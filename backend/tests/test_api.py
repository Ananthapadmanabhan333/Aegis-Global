import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "uptime_target": "99.99%"}

def test_get_risk_score_no_auth():
    """Ensure API key verification works"""
    response = client.get("/api/v1/risk-score?lat=45&lon=-93")
    assert response.status_code == 403
    assert response.json() == {"detail": "Could not validate API credentials"}

def test_get_risk_score_with_auth():
    """Ensure ML risk scoring endpoints return the right schema"""
    response = client.get(
        "/api/v1/risk-score?lat=45&lon=-93",
        headers={"X-Api-Key": "DEMO_ENTERPRISE_KEY_2026"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "overall_risk_score" in data
    assert "flood_prob" in data
    assert "severity_level" in data
    assert 0 <= data["overall_risk_score"] <= 100

def test_get_alerts_for_region():
    response = client.get(
        "/api/v1/disaster-alerts?region=Mumbai",
        headers={"X-Api-Key": "DEMO_ENTERPRISE_KEY_2026"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["region"] == "Mumbai"
    assert len(data["active_alerts"]) > 0
