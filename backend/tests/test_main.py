import json

import pytest
from fastapi.testclient import TestClient

import main


client = TestClient(main.app)


def test_root_and_health_without_api_key(monkeypatch):
    monkeypatch.setattr(main, "SARVAM_API_KEY", None)
    assert client.get("/").status_code == 200
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "sarvam_configured": False}


def test_analyze_rejects_short_text():
    response = client.post("/api/analyze", json={"text": "short", "language": "English"})
    assert response.status_code == 422


def test_analyze_rejects_unsupported_language():
    response = client.post("/api/analyze", json={"text": "This is a sufficiently long test message.", "language": "French"})
    assert response.status_code == 422


def test_analyze_requires_api_key(monkeypatch):
    monkeypatch.setattr(main, "SARVAM_API_KEY", None)
    response = client.post("/api/analyze", json={"text": "This is a sufficiently long test message.", "language": "English"})
    assert response.status_code == 503


def test_extract_json_plain_and_fenced():
    expected = {"risk_score": 12, "risk_level": "low"}
    assert main.extract_json(json.dumps(expected)) == expected
    assert main.extract_json("```json\n" + json.dumps(expected) + "\n```") == expected


def test_analysis_schema_accepts_valid_result():
    result = main.Analysis.model_validate({
        "risk_score": 75,
        "risk_level": "high",
        "summary": "Urgent request for sensitive information.",
        "detected_tactics": [{"name": "Urgency", "evidence": "today", "explanation": "Creates pressure."}],
        "recommended_actions": ["Verify through the official app."],
        "disclaimer": "Automated assessment; not proof.",
    })
    assert result.risk_score == 75
    assert result.risk_level == "high"


def test_analysis_schema_rejects_out_of_range_score():
    with pytest.raises(Exception):
        main.Analysis.model_validate({
            "risk_score": 120,
            "risk_level": "high",
            "summary": "Test",
            "detected_tactics": [],
            "recommended_actions": ["Verify independently."],
            "disclaimer": "Not proof.",
        })



def test_analysis_with_warning_tactic_cannot_have_zero_score():
    result = main.Analysis.model_validate({
        "risk_score": 0,
        "risk_level": "low",
        "summary": "One weak pressure indicator was found.",
        "detected_tactics": [{
            "name": "Urgency or pressure",
            "evidence": "may result in a temporary restriction",
            "explanation": "This wording may encourage hurried action."
        }],
        "recommended_actions": ["Verify through the bank's official channel."],
        "disclaimer": "Automated assessment; not proof."
    })
    assert result.risk_score == 20
    assert result.risk_level == "low"


def test_analysis_risk_level_is_aligned_with_score():
    result = main.Analysis.model_validate({
        "risk_score": 45,
        "risk_level": "low",
        "summary": "Several warning signs were found.",
        "detected_tactics": [],
        "recommended_actions": ["Verify independently."],
        "disclaimer": "Automated assessment; not proof."
    })
    assert result.risk_level == "medium"



def test_bulbul_v4_request_uses_language_specific_personas_and_risk_pace():
    low = main.build_bulbul_request(main.SpeakWarningRequest(
        text="Please verify independently.", language="English", risk_level="low"
    ))
    high = main.build_bulbul_request(main.SpeakWarningRequest(
        text="Do not share your OTP.", language="Hindi", risk_level="high"
    ))
    telugu = main.build_bulbul_request(main.SpeakWarningRequest(
        text="జాగ్రత్తగా ఉండండి.", language="Telugu", risk_level="medium"
    ))

    assert low["model"] == "bulbul:v4-flash"
    assert low["speaker"] == "aparna_en_companion"
    assert low["pace"] == 0.9
    assert high["speaker"] == "priya_hi_recovery"
    assert high["pace"] == 1.1
    assert telugu["language_code"] == "te-IN"
    assert telugu["speaker"] == "kavitha_te_conversation"


def test_elder_mode_slows_voice_and_adds_one_simple_instruction():
    request = main.build_bulbul_request(main.SpeakWarningRequest(
        text="ScamShield warning.", language="English", risk_level="high", elder_mode=True
    ))
    assert request["pace"] == 0.8
    assert request["text"].count("Do not pay or share codes; call a family member you trust.") == 1
    assert "call a family member you trust." in request["text"]


def test_elder_mode_can_be_disabled_for_practice_call_transcripts():
    request = main.build_bulbul_request(main.SpeakWarningRequest(
        text="Caller: This is a practice call.",
        language="English",
        risk_level="high",
        elder_mode=True,
        include_elder_instruction=False,
    ))
    assert request["pace"] == 0.8
    assert request["text"] == "Caller: This is a practice call."


def test_speak_warning_requires_api_key(monkeypatch):
    monkeypatch.setattr(main, "SARVAM_API_KEY", None)
    response = client.post("/api/speak-warning", json={
        "text": "Do not share your OTP.",
        "language": "English",
    })
    assert response.status_code == 503


def test_speak_warning_rejects_unsupported_language():
    response = client.post("/api/speak-warning", json={
        "text": "Do not share your OTP.",
        "language": "French",
    })
    assert response.status_code == 422


def test_speak_warning_rejects_empty_text():
    response = client.post("/api/speak-warning", json={
        "text": "",
        "language": "English",
    })
    assert response.status_code == 422



def test_detects_kyc_account_blocking_urgency_and_link_request():
    message = (
        "Your bank account will be blocked today. Complete your KYC immediately "
        "using this link to avoid losing access."
    )
    findings = main.detect_rule_based_tactics(message)
    names = {item.name for item in findings}
    assert "Account blocking threat" in names
    assert "Urgency or pressure" in names
    assert "KYC verification pressure" in names
    assert "Link-based action request" in names


def test_high_signal_message_gets_consistent_elevated_risk():
    message = (
        "Your bank account will be blocked today. Complete your KYC immediately "
        "using this link to avoid losing access."
    )
    findings = main.detect_rule_based_tactics(message)
    result = main.Analysis.model_validate({
        "risk_score": 15,
        "risk_level": "low",
        "summary": "KYC and account warning.",
        "detected_tactics": [item.model_dump() for item in findings],
        "recommended_actions": ["Do not open the link. Verify in your bank's official app."],
        "disclaimer": "Automated assessment; not proof."
    })
    assert result.risk_score >= 70
    assert result.risk_level == "high"


def test_detects_credential_and_remote_access_requests():
    message = "Your refund is pending. Share your OTP and install AnyDesk for verification."
    names = {item.name for item in main.detect_rule_based_tactics(message)}
    assert "Request for sensitive information" in names
    assert "Remote access or screen-sharing request" in names
    assert "Loan or refund bait" in names


def test_detects_delivery_and_investment_scam_indicators():
    delivery = "Your parcel is held. Pay the customs fee using this link to release it."
    investment = "Guaranteed returns every day. Double your money with this crypto investment."
    delivery_names = {item.name for item in main.detect_rule_based_tactics(delivery)}
    investment_names = {item.name for item in main.detect_rule_based_tactics(investment)}
    assert "Delivery or parcel scam indicator" in delivery_names
    assert "Link-based action request" in delivery_names
    assert "Investment or trading scam indicator" in investment_names


def test_detects_job_and_multilingual_indicators():
    message = "घर बैठे कमाएं, रोज़ाना कमाई के लिए पहले रिचार्ज करें"
    names = {item.name for item in main.detect_rule_based_tactics(message)}
    assert "Job or task scam indicator" in names


def test_bank_name_alone_is_not_an_impersonation_signal():
    message = "SBI monthly statement is available in your app."
    names = {item.name for item in main.detect_rule_based_tactics(message)}
    assert "Financial institution impersonation" not in names


def test_genuine_bank_notice_without_pressure_is_not_auto_flagged():
    message = (
        "Your monthly bank statement is available in the mobile app. "
        "Open the app you normally use to review your transactions."
    )
    names = {item.name for item in main.detect_rule_based_tactics(message)}
    assert "Account blocking threat" not in names
    assert "Urgency or pressure" not in names
    assert "KYC verification pressure" not in names
