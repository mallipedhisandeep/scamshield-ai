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
    assert result.risk_score == 10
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
