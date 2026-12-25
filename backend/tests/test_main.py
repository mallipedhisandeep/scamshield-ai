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
