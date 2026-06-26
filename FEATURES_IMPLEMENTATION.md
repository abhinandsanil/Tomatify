# Tomatify Advanced Features - API Documentation

## New Features Implemented

### 1. Disease Severity Estimation ✅
**Module:** `severity_estimator.py`

Estimates disease severity based on:
- Disease type (baseline severity characteristics)
- Model confidence score
- Combined severity score (0-1 scale)

**Severity Levels:**
- Low (< 0.35)
- Moderate (0.35-0.60)
- High (0.60-0.80)
- Critical (> 0.80)

#### Endpoints:
```bash
POST /severity/estimate
Parameters:
  - disease_name: str
  - confidence: float (0-1)

Response:
{
  "disease": "Tomato Late Blight",
  "confidence": 0.92,
  "severity_level": "Critical",
  "severity_score": 0.89,
  "description": "Highly destructive fungal disease, rapid progression",
  "urgency_action": "URGENT: Apply treatments today..."
}
```

---

### 2. Environmental Risk Prediction ✅
**Module:** `environmental_risk.py`

Predicts disease outbreak risk based on:
- Temperature (optimal range per disease)
- Humidity levels (optimal range per disease)
- Rainfall and leaf wetness conditions
- Wind speed
- Soil moisture

**Risk Levels:**
- Very Low Risk (< 0.20)
- Low Risk (0.20-0.40)
- Moderate Risk (0.40-0.60)
- High Risk (0.60-0.80)
- Very High Risk (> 0.80)

#### Endpoints:
```bash
POST /environmental-risk/predict
Parameters:
  - disease_name: str
  - conditions: EnvironmentalConditionsInput {
      temperature: float,
      humidity: float,
      rainfall: float,
      soil_moisture: float (optional),
      wind_speed: float (optional),
      leaf_wetness_hours: float (optional)
    }

Response:
{
  "disease": "Tomato Late Blight",
  "environmental_conditions": {...},
  "risk_assessment": {
    "risk_level": "Very High",
    "risk_score": 0.87,
    "description": "Disease spread risk is Very High...",
    "recommendations": [
      "⚠️ HIGH RISK: Conditions are favorable for Late Blight",
      "🔍 Inspect plants daily for early symptoms",
      "💧 Avoid overhead irrigation..."
    ]
  }
}
```

#### 7-Day Forecast:
```bash
POST /environmental-risk/forecast
Parameters:
  - disease_name: str
  - forecasts: List[EnvironmentalConditionsInput] (max 7 days)

Response:
{
  "disease": "Tomato Late Blight",
  "forecast": {
    "day_1": {
      "risk_level": "High",
      "risk_score": 0.72,
      "temperature": 18.5,
      "humidity": 88,
      "rainfall": 3.2,
      "top_concern": "⚠️ HIGH RISK: Conditions are favorable..."
    },
    ...
  }
}
```

---

### 3. Hardware Notification Support ✅
**Module:** `hardware_notifications.py`

Sends notifications across multiple channels:
- Browser Push Notifications
- Email
- SMS
- IoT Devices
- Webhooks

#### Endpoints:

##### Register Device:
```bash
POST /notifications/device/register
Body:
{
  "device_id": "farmer_001",
  "device_type": "mobile",
  "channels": ["browser_push", "email", "sms"],
  "config": {
    "email_address": "farmer@example.com",
    "phone_number": "+91-9876543210",
    "notification_token": "..."
  }
}

Response:
{
  "success": true,
  "device_id": "farmer_001",
  "message": "Device registered successfully"
}
```

##### Send Notification:
```bash
POST /notifications/send
Parameters:
  - device_id: str
  - title: str
  - message: str
  - priority: str ("LOW", "MEDIUM", "HIGH", "CRITICAL")
  - action_url: str (optional)
  - image_url: str (optional)

Response:
{
  "success": true,
  "device_id": "farmer_001",
  "channels": {
    "browser_push": {"success": true, "message": "..."},
    "email": {"success": true, "message": "...", "recipient": "farmer@example.com"},
    "sms": {"success": true, "message": "...", "recipient": "+91-9876543210"}
  }
}
```

##### Get Notification History:
```bash
GET /notifications/history/{device_id}?limit=50

Response:
{
  "device_id": "farmer_001",
  "total_notifications": 12,
  "history": [
    {
      "device_id": "farmer_001",
      "title": "Late Blight Alert",
      "message": "High risk detected",
      "priority": "CRITICAL",
      "timestamp": "2024-01-15T10:30:00",
      "results": {...}
    }
  ]
}
```

##### Disable/Enable Device:
```bash
POST /notifications/device/{device_id}/disable
POST /notifications/device/{device_id}/enable

Response:
{
  "device_id": "farmer_001",
  "disabled": true / enabled: true
}
```

---

### 4. IoT Farmer Advisory Hardware ✅
**Module:** `iot_advisory_hardware.py`

Integrates IoT devices deployed in the field:
- Weather Stations
- Soil Sensors
- Leaf Wetness Sensors
- Smart Sprayers
- Advisory Displays
- Pest Traps

#### Endpoints:

##### Register IoT Device:
```bash
POST /iot/device/register
Parameters:
  - device_id: str
  - device_type: str ("weather_station", "soil_sensor", "leaf_wetness_sensor", "smart_sprayer", "advisory_display", "pest_trap")
  - latitude: float
  - longitude: float
  - config: Dict (device-specific configuration)

Response:
{
  "success": true,
  "device_id": "ws_001",
  "device_type": "weather_station"
}
```

##### Add Sensor Reading:
```bash
POST /iot/sensor/reading
Body:
{
  "device_id": "ws_001",
  "sensor_type": "temperature",
  "value": 24.5,
  "unit": "celsius"
}

Response:
{
  "success": true,
  "device_id": "ws_001",
  "sensor_type": "temperature",
  "message": "Reading recorded"
}
```

##### Get Current Field Conditions:
```bash
GET /iot/field-conditions

Response:
{
  "timestamp": "2024-01-15T10:30:00",
  "temperature": 24.5,
  "humidity": 78,
  "soil_moisture": 62,
  "leaf_wetness": 0.45,
  "wind_speed": 1.2,
  "rainfall_24h": 2.3
}
```

##### Get Spray Timing Recommendation:
```bash
POST /iot/spray/recommend
Parameters:
  - disease_name: str
  - conditions: EnvironmentalConditionsInput

Response:
{
  "disease": "Tomato Late Blight",
  "recommendation": "urgent",  # "urgent", "curative", "preventive", "no_spray"
  "description": "Perfect conditions NOW - spray immediately!",
  "action_items": [
    "✅ Temperature 18°C is optimal for spray",
    "✅ Humidity 88% supports good coverage",
    "✅ Wind speed is low - good for spray application",
    "⚠️ Leaves are dry - light irrigation before spray may help",
    "📍 Overall Score: 85/100"
  ]
}
```

##### Schedule Automated Spray:
```bash
POST /iot/spray/schedule
Body:
{
  "device_id": "sprayer_001",
  "disease_name": "Tomato Late Blight",
  "chemical_name": "Metalaxyl-M + Chlorothalonil",
  "dosage_liters": 100,
  "target_area_hectares": 2.5
}

Response:
{
  "success": true,
  "schedule": {
    "device_id": "sprayer_001",
    "disease_target": "Tomato Late Blight",
    "chemical": "Metalaxyl-M + Chlorothalonil",
    "total_dosage": 100,
    "application_rate": 40,  # L/ha
    "status": "scheduled",
    "instructions": {
      "preparation": [...],
      "application": [...],
      "safety": [...]
    }
  },
  "message": "Spray scheduled for Late Blight treatment"
}
```

##### Activate Advisory Display:
```bash
GET /iot/advisory/display/{device_id}?title=&advisory_text=&severity_color=&priority_level=

Response:
{
  "success": true,
  "message": "Advisory displayed on device",
  "payload": {
    "type": "advisory",
    "title": "Late Blight Alert",
    "text": "High infection risk detected...",
    "color": "#FF0000",
    "priority": 5,
    "sound_alert": true
  }
}
```

##### Get IoT Devices Status:
```bash
GET /iot/devices/status

Response:
{
  "total_devices": 5,
  "active_devices": 4,
  "low_battery_devices": ["sensor_003"],
  "devices": {
    "ws_001": {
      "type": "weather_station",
      "enabled": true,
      "battery": 85,
      "last_reading": "2024-01-15T10:25:00"
    },
    ...
  }
}
```

##### Analyze Sensor Trends:
```bash
GET /iot/analysis/trends?days=7

Response:
{
  "status": "success",
  "trends": {
    "temperature": {
      "average": 22.3,
      "trend": "decreasing",
      "latest": 20.5,
      "readings_count": 168
    },
    "humidity": {...},
    "soil_moisture": {...}
  },
  "analysis_period_days": 7
}
```

---

## Integration Example

### Complete Disease Detection + Risk Analysis + Notification + Advisory Flow

```python
import requests

BASE_URL = "http://localhost:8000"

# Step 1: Upload image and get disease prediction
files = {'file': open('tomato_leaf.jpg', 'rb')}
response = requests.post(f"{BASE_URL}/predict", files=files)
disease_data = response.json()
disease = disease_data['disease']
confidence = disease_data['confidence'] / 100

# Step 2: Get environmental conditions from IoT sensors
field_conditions = requests.get(f"{BASE_URL}/iot/field-conditions").json()

# Step 3: Estimate severity
severity = requests.post(
    f"{BASE_URL}/severity/estimate",
    params={'disease_name': disease, 'confidence': confidence}
).json()

# Step 4: Predict environmental risk
risk = requests.post(
    f"{BASE_URL}/environmental-risk/predict",
    params={'disease_name': disease},
    json=field_conditions
).json()

# Step 5: Get spray recommendation
spray_rec = requests.post(
    f"{BASE_URL}/iot/spray/recommend",
    params={'disease_name': disease},
    json=field_conditions
).json()

# Step 6: Send notifications to farmer
notification = requests.post(
    f"{BASE_URL}/notifications/send",
    params={
      'device_id': 'farmer_001',
      'title': f'Alert: {disease} Detected',
      'message': f'Severity: {severity["severity_level"]}, Risk: {risk["risk_assessment"]["risk_level"]}',
      'priority': 'CRITICAL' if severity['severity_level'] == 'Critical' else 'HIGH'
    }
).json()

# Step 7: Schedule automated spray if risk is very high
if risk['risk_assessment']['risk_level'] == 'Very High':
    spray_schedule = requests.post(
        f"{BASE_URL}/iot/spray/schedule",
        json={
          'device_id': 'sprayer_001',
          'disease_name': disease,
          'chemical_name': 'Recommended fungicide',
          'dosage_liters': 100,
          'target_area_hectares': 2.5
        }
    ).json()

print("✅ Complete workflow executed successfully!")
```

---

## Summary of Features

| Feature | Status | Module | Key Capabilities |
|---------|--------|--------|------------------|
| Disease Severity Estimation | ✅ | `severity_estimator.py` | 4-level severity classification, urgency actions |
| Environmental Risk Prediction | ✅ | `environmental_risk.py` | 5-level risk assessment, 7-day forecast, farmer recommendations |
| Hardware Notifications | ✅ | `hardware_notifications.py` | Multi-channel delivery (browser, email, SMS, IoT, webhook), notification history |
| IoT Farmer Advisory | ✅ | `iot_advisory_hardware.py` | Device registration, sensor data, spray recommendations, automated scheduling |
| Multilingual Support | ✅ | `translations.ts` | English, Malayalam, Hindi |

---

## Setup Instructions

1. **Install dependencies:**
```bash
pip install fastapi pydantic
```

2. **Run the API:**
```bash
cd backend
python app.py
```

3. **API will be available at:**
```
http://localhost:8000
API Docs: http://localhost:8000/docs
```

---

## Testing the Features

### Test Disease Severity:
```bash
curl -X POST "http://localhost:8000/severity/estimate?disease_name=Tomato%20Late%20Blight&confidence=0.92"
```

### Test Environmental Risk:
```bash
curl -X POST "http://localhost:8000/environmental-risk/predict?disease_name=Tomato%20Late%20Blight" \
  -H "Content-Type: application/json" \
  -d '{
    "temperature": 18,
    "humidity": 88,
    "rainfall": 5.2,
    "leaf_wetness_hours": 12
  }'
```

### Test Notification:
```bash
curl -X POST "http://localhost:8000/notifications/send?device_id=farmer_001&title=Test&message=Testing&priority=HIGH"
```

### Test IoT Spray Recommendation:
```bash
curl -X POST "http://localhost:8000/iot/spray/recommend?disease_name=Tomato%20Late%20Blight" \
  -H "Content-Type: application/json" \
  -d '{
    "temperature": 18,
    "humidity": 88,
    "rainfall": 0,
    "wind_speed": 1.2
  }'
```

---

## Next Steps

- [ ] Frontend components for severity display
- [ ] Real-time notification UI
- [ ] IoT device management dashboard
- [ ] 7-day risk forecast visualization
- [ ] Automated spray scheduling UI
- [ ] Mobile app integration
- [ ] SMS/Email gateway integration
- [ ] MQTT integration for IoT devices
