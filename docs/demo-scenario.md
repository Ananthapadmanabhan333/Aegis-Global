# Aegis Global: Demo Scenario

## The Setup
**Location:** Mumbai, India (High density, coastal, prone to flash floods).
**Time:** August 15th, 2026. Monsoon season.
**Event:** A rapidly forming low-pressure system off the Arabian Sea.

## 1. Data Ingestion (T - 24 Hours)
Behind the scenes, the Aegis Kafka stream is ingesting:
1.  **NASA GPM (Global Precipitation Measurement)** data showing a 200mm rainfall anomaly moving eastward.
2.  **OpenWeatherMap API** updates validating the pressure drop.
3.  **Mithi River Gauges** showing water levels 0.5m below overflowing capacity.

## 2. AI Inference (T - 23 Hours 55 Minutes)
The `aegis-alert-worker` pulls the latest features from Redis.
The PyTorch `FloodRiskLSTM` evaluates the conditions on a 1x1 km grid of Mumbai.
*   **Grid ID:** `te7u9m` (Dharavi / Kurla region)
*   **Result:** The model outputs a continuous probability of `0.94` (94% certainty) for severe flash flooding within the next 4 hours. SHAP explainability confirms that the saturated soil moisture index + sudden rainfall spike are the primary drivers.

## 3. The Enterprise API Query
An insurance giant runs an automated polling check against the Aegis `/api/v1/risk-score` endpoint for a multiplex under their commercial policy.

**Request:**
```http
GET /api/v1/risk-score?lat=19.0710&lon=72.8803
X-Api-Key: DEMO_ENTERPRISE_KEY_2026
```

**Response (< 200ms latency from Redis):**
```json
{
  "lat": 19.0710,
  "lon": 72.8803,
  "geohash": "te7u9m",
  "overall_risk_score": 94.0,
  "flood_prob": 94.0,
  "cyclone_prob": 12.0,
  "severity_level": "CRITICAL",
  "confidence_index": 0.94,
  "calculation_latency_ms": 42.1
}
```
*Result:* The insurance company instantly issues a push notification to their corporate client to activate flood barriers.

## 4. Automated Evacuation Intelligence (T - 2 Hours)
Aegis PostGIS database automatically triggers a spatial query: *"Find all Aegis consumer mobile app users residing in the overlapping CRITICAL risk polygons."*
Users receive a high-priority push notification.

**Alert Content:**
"CRITICAL: Flash Flood expected in your area in 2 hours.
Prediction Confidence: 94%.
Recommended Action: Evacuate immediately.
Safest Route: Your mapped route to Shelter North-9 avoids the predicted flood pooling zone on LBS Marg. Tap to open Navigation."

*Behind the scenes:* Aegis has dynamically queried Google Maps routing API, overlaid its own predicted flood poly-grids, and calculated a safe route avoiding the threatened zones. 
