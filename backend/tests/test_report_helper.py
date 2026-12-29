from report_helper import NOT_PROVIDED, normalize_report, redact_sensitive_text


def test_redacts_otp_password_and_aadhaar_but_preserves_transaction_reference():
    text = (
        "I shared OTP 123456 and password is Secret123. "
        "My Aadhaar number is 1234 5678 9012. UTR reference is 987654321012."
    )
    cleaned = redact_sensitive_text(text)
    assert "123456" not in cleaned
    assert "Secret123" not in cleaned
    assert "1234 5678 9012" not in cleaned
    assert "987654321012" in cleaned


def test_missing_report_fields_are_marked_not_provided():
    report = normalize_report({"incident_timeline": "I received a call."}, "I received a call.")
    assert report["incident_timeline"] == "I received a call."
    assert report["amount_lost"] == NOT_PROVIDED
    assert report["payment_method"] == NOT_PROVIDED
    assert report["transaction_reference"] == NOT_PROVIDED


def test_complaint_draft_is_created_when_model_omits_it():
    report = normalize_report({"amount_lost": "₹2,000"}, "I lost ₹2,000.")
    assert "₹2,000" in report["complaint_draft"]
    assert "Not provided" in report["complaint_draft"]

 
def test_selected_evidence_is_added_as_user_reported_not_verified():
    evidence = [
        "Screenshots of chats, profiles, websites or payment requests",
        "Untrusted item supplied by a client",
    ]
    report = normalize_report(
        {"incident_timeline": "I received a suspicious message."},
        "I received a suspicious message.",
        evidence,
    )
    draft = report["complaint_draft"]
    assert "Screenshots of chats, profiles, websites or payment requests" in draft
    assert "not independently verified" in draft
    assert "Untrusted item supplied by a client" not in draft
