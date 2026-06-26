from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict
from PIL import Image
import io
import torch
import torch.nn.functional as F
import numpy as np
import base64
from torchvision import transforms
from model import EfficientNetB2_Swin
from severity_estimator import DiseaseSeverity, SeverityLevel
from environmental_risk import EnvironmentalRiskPredictor, EnvironmentalData, RiskLevel
from hardware_notifications import HardwareNotificationManager, NotificationChannel, NotificationPriority
from iot_advisory_hardware import IoTFarmerAdvisoryHardware, IoTDeviceType, SensorReading
from datetime import datetime
from gemini_advisor import generate_crop_advisory

app = FastAPI(title="Tomatify API", description="AI-Powered Tomato Disease Detection with Severity, Environmental Risk, Notifications & IoT")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize managers
notification_manager = HardwareNotificationManager()
iot_hardware = IoTFarmerAdvisoryHardware()

# Disease classes
class_names = [
    "Tomato Bacterial spot",
    "Tomato Early Blight",
    "Tomato Healthy",
    "Tomato Late Blight",
    "Tomato Leaf Mold",
    "Tomato Mosaic Virus",
    "Tomato Septoria Leaf Spot",
    "Tomato Spider mites",
    "Tomato Target spot",
    "Tomato Yellow Leaf Curl virus"
]

# Device
device = "cpu"

# Load model
model = EfficientNetB2_Swin(num_classes=10)
model.load_state_dict(
    torch.load("best_VBL_model.pth", map_location=device)
)
model.eval()

# Image preprocessing
transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])

# ==================== Pydantic Models ====================
class EnvironmentalConditionsInput(BaseModel):
    temperature: float
    humidity: float
    rainfall: float
    soil_moisture: Optional[float] = None
    wind_speed: Optional[float] = None
    leaf_wetness_hours: Optional[float] = None

class DeviceRegistration(BaseModel):
    device_id: str
    device_type: str
    channels: List[str]
    config: Dict

class SensorReadingInput(BaseModel):
    device_id: str
    sensor_type: str
    value: float
    unit: str



class SprayScheduleRequest(BaseModel):
    device_id: str
    disease_name: str
    chemical_name: str
    dosage_liters: float
    target_area_hectares: float

class GeminiRequest(BaseModel):
    disease: str
# ==================== Core Endpoints ====================

@app.get("/")
def home():
    return {
        "message": "Tomatify API Running with Advanced Features",
        "features": [
            "Disease Classification",
            "Severity Estimation",
            "Environmental Risk Prediction",
            "Hardware Notifications",
            "IoT Farmer Advisory"
        ]
    }

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    """
    Predict disease and provide comprehensive analysis including severity and risk assessment
    """
    file_bytes = await file.read()
    image_pil = Image.open(
        io.BytesIO(file_bytes)
    ).convert("RGB")

    image = transform(image_pil).unsqueeze(0)

    with torch.no_grad():
        output = model(image)
        probabilities = torch.softmax(output, dim=1)
        confidence, pred = torch.max(probabilities, dim=1)

    disease = class_names[pred.item()]
    confidence_value = confidence.item()
    pred_class = pred.item()

    # --- Grad-CAM Generation ---
    try:
        input_tensor = image.clone().requires_grad_(True)
        activations = []
        gradients = []
        
        def forward_hook(module, input, output):
            activations.append(output)
            
        def backward_hook(module, grad_input, grad_output):
            gradients.append(grad_output[0])
            
        target_layer = model.backbone.features[-1]
        h1 = target_layer.register_forward_hook(forward_hook)
        h2 = target_layer.register_full_backward_hook(backward_hook)
        
        # Forward pass with grads enabled
        output_grad = model(input_tensor)
        loss = output_grad[0, pred_class]
        
        model.zero_grad()
        loss.backward()
        
        h1.remove()
        h2.remove()
        
        acts = activations[0]
        grads = gradients[0]
        weights = torch.mean(grads, dim=(2, 3), keepdim=True)
        gradcam = torch.sum(weights * acts, dim=1, keepdim=True)
        gradcam = F.relu(gradcam)
        
        gradcam = gradcam - gradcam.min()
        gradcam = gradcam / (gradcam.max() + 1e-8)
        gradcam = F.interpolate(gradcam, size=(224, 224), mode='bilinear', align_corners=False)
        gradcam_np = gradcam[0, 0].detach().cpu().numpy()
        
        # Overlay heatmap on original image
        original_resized = image_pil.resize((224, 224))
        original_np = np.array(original_resized, dtype=np.float32) / 255.0
        
        # Colormap (JET approximation)
        x = gradcam_np
        r = np.clip(1.5 - np.abs(4 * x - 3.0), 0, 1)
        g = np.clip(1.5 - np.abs(4 * x - 2.0), 0, 1)
        b = np.clip(1.5 - np.abs(4 * x - 1.0), 0, 1)
        colormap_np = np.stack([r, g, b], axis=-1)
        
        alpha = 0.5
        blended_np = alpha * colormap_np + (1.0 - alpha) * original_np
        blended_np = np.clip(blended_np * 255, 0, 255).astype(np.uint8)
        
        gradcam_pil = Image.fromarray(blended_np)
        buffered = io.BytesIO()
        gradcam_pil.save(buffered, format="JPEG")
        gradcam_base64 = "data:image/jpeg;base64," + base64.b64encode(buffered.getvalue()).decode("utf-8")
    except Exception as e:
        print(f"Error generating Grad-CAM: {e}")
        gradcam_base64 = ""

    # --- LIME Generation (Optimized 6x6 grid, 32 perturbations) ---
    try:
        grid_size = 6
        num_perturbed = 32
        batch_size = 32
        
        perturbed_masks = torch.bernoulli(torch.full((num_perturbed, 1, grid_size, grid_size), 0.5))
        masks_224 = F.interpolate(perturbed_masks, size=(224, 224), mode='nearest')
        
        expanded_input = image.expand(num_perturbed, -1, -1, -1)
        perturbed_inputs = expanded_input * masks_224
        
        preds_lime = []
        with torch.no_grad():
            batch_out = model(perturbed_inputs)
            batch_probs = torch.softmax(batch_out, dim=1)
            preds_lime = batch_probs[:, pred_class]
            
        X = perturbed_masks.view(num_perturbed, -1)
        y = preds_lime.unsqueeze(1)
        lambda_val = 1.0
        X_T = X.t()
        reg_weights = torch.linalg.solve(
            X_T @ X + lambda_val * torch.eye(X.shape[1]),
            X_T @ y
        ).squeeze(1)
        
        # Select top 10 positive patches
        top_indices = torch.topk(reg_weights, k=10).indices
        
        lime_mask_6x6 = torch.zeros(36)
        lime_mask_6x6[top_indices] = 1.0
        lime_mask_6x6 = lime_mask_6x6.view(1, 1, 6, 6)
        lime_mask_224 = F.interpolate(lime_mask_6x6, size=(224, 224), mode='nearest')[0, 0].numpy()
        
        original_resized = image_pil.resize((224, 224))
        original_np = np.array(original_resized, dtype=np.float32) / 255.0
        background_dimmed = original_np * 0.15
        
        lime_np = lime_mask_224[..., np.newaxis] * original_np + (1.0 - lime_mask_224[..., np.newaxis]) * background_dimmed
        lime_np = np.clip(lime_np * 255, 0, 255).astype(np.uint8)
        
        lime_pil = Image.fromarray(lime_np)
        buffered_lime = io.BytesIO()
        lime_pil.save(buffered_lime, format="JPEG")
        lime_base64 = "data:image/jpeg;base64," + base64.b64encode(buffered_lime.getvalue()).decode("utf-8")
    except Exception as e:
        print(f"Error generating LIME: {e}")
        lime_base64 = ""

    # Estimate severity
    severity_level, severity_score, severity_description = DiseaseSeverity.estimate_severity(
        disease, confidence_value
    )
    urgency_action = DiseaseSeverity.get_urgency_action(severity_level)

    return {
        "disease": disease,
        "confidence": round(confidence_value * 100, 2),
        "gradcam_image": gradcam_base64,
        "lime_image": lime_base64,
        "severity": {
            "level": severity_level.value,
            "score": round(severity_score, 3),
            "description": severity_description,
            "recommended_action": urgency_action
        }
    }

# ==================== Severity Assessment Endpoints ====================

@app.post("/severity/estimate")
async def estimate_severity(disease_name: str, confidence: float):
    """Estimate disease severity based on disease type and model confidence"""
    if not 0 <= confidence <= 1:
        raise HTTPException(status_code=400, detail="Confidence must be between 0 and 1")
    
    severity_level, severity_score, description = DiseaseSeverity.estimate_severity(
        disease_name, confidence
    )
    urgency = DiseaseSeverity.get_urgency_action(severity_level)
    
    return {
        "disease": disease_name,
        "confidence": confidence,
        "severity_level": severity_level.value,
        "severity_score": round(severity_score, 3),
        "description": description,
        "urgency_action": urgency
    }

# ==================== Environmental Risk Prediction Endpoints ====================

@app.post("/environmental-risk/predict")
async def predict_environmental_risk(
    disease_name: str,
    conditions: EnvironmentalConditionsInput
):
    """
    Predict disease outbreak risk based on environmental conditions
    """
    env_data = EnvironmentalData(
        temperature=conditions.temperature,
        humidity=conditions.humidity,
        rainfall=conditions.rainfall,
        soil_moisture=conditions.soil_moisture,
        wind_speed=conditions.wind_speed,
        leaf_wetness_hours=conditions.leaf_wetness_hours
    )
    
    risk_level, risk_score, description, recommendations = EnvironmentalRiskPredictor.predict_disease_risk(
        disease_name, env_data
    )
    
    return {
        "disease": disease_name,
        "environmental_conditions": {
            "temperature": conditions.temperature,
            "humidity": conditions.humidity,
            "rainfall": conditions.rainfall
        },
        "risk_assessment": {
            "risk_level": risk_level.value,
            "risk_score": round(risk_score, 3),
            "description": description,
            "recommendations": recommendations
        }
    }

@app.post("/environmental-risk/forecast")
async def forecast_weekly_risk(disease_name: str, forecasts: List[EnvironmentalConditionsInput]):
    """
    Forecast disease risk for 7 days based on weather forecast
    """
    if len(forecasts) > 7:
        raise HTTPException(status_code=400, detail="Maximum 7 days forecast allowed")
    
    env_data_list = [
        EnvironmentalData(
            temperature=f.temperature,
            humidity=f.humidity,
            rainfall=f.rainfall,
            soil_moisture=f.soil_moisture,
            wind_speed=f.wind_speed,
            leaf_wetness_hours=f.leaf_wetness_hours
        )
        for f in forecasts
    ]
    
    forecast_result = EnvironmentalRiskPredictor.forecast_weekly_risk(disease_name, env_data_list)
    
    return {
        "disease": disease_name,
        "forecast": forecast_result
    }

# ==================== Hardware Notification Endpoints ====================

@app.post("/notifications/device/register")
async def register_notification_device(registration: DeviceRegistration):
    """Register a device for receiving notifications"""
    channels = [NotificationChannel[ch.upper()] for ch in registration.channels]
    
    success = notification_manager.register_device(
        registration.device_id,
        registration.device_type,
        channels,
        registration.config
    )
    
    return {
        "success": success,
        "device_id": registration.device_id,
        "message": "Device registered successfully" if success else "Registration failed"
    }

@app.post("/notifications/send")
async def send_notification(
    device_id: str,
    title: str,
    message: str,
    priority: str = "MEDIUM",
    action_url: Optional[str] = None,
    image_url: Optional[str] = None
):
    """Send notification to a registered device"""
    try:
        priority_level = NotificationPriority[priority.upper()]
    except KeyError:
        raise HTTPException(status_code=400, detail=f"Invalid priority: {priority}")
    
    result = notification_manager.send_notification(
        device_id,
        title,
        message,
        priority_level,
        action_url,
        image_url
    )
    
    return result

@app.get("/notifications/history/{device_id}")
async def get_notification_history(device_id: str, limit: int = 50):
    """Get notification history for a device"""
    history = notification_manager.get_notification_history(device_id, limit)
    
    return {
        "device_id": device_id,
        "total_notifications": len(history),
        "history": history
    }

@app.post("/notifications/device/{device_id}/disable")
async def disable_device(device_id: str):
    """Disable notifications for a device"""
    success = notification_manager.disable_device(device_id)
    return {"device_id": device_id, "disabled": success}

@app.post("/notifications/device/{device_id}/enable")
async def enable_device(device_id: str):
    """Enable notifications for a device"""
    success = notification_manager.enable_device(device_id)
    return {"device_id": device_id, "enabled": success}

# ==================== IoT Farmer Advisory Hardware Endpoints ====================

@app.post("/iot/device/register")
async def register_iot_device(
    device_id: str,
    device_type: str,
    latitude: float,
    longitude: float,
    config: Dict
):
    """Register an IoT device in the field"""
    try:
        iot_type = IoTDeviceType[device_type.upper()]
    except KeyError:
        raise HTTPException(status_code=400, detail=f"Invalid device type: {device_type}")
    
    success = iot_hardware.register_iot_device(
        device_id,
        iot_type,
        {"latitude": latitude, "longitude": longitude},
        config
    )
    
    return {
        "success": success,
        "device_id": device_id,
        "device_type": device_type
    }

@app.post("/iot/sensor/reading")
async def add_sensor_reading(reading: SensorReadingInput):
    """Add sensor reading from IoT device"""
    sensor_reading = SensorReading(
        device_id=reading.device_id,
        sensor_type=reading.sensor_type,
        value=reading.value,
        unit=reading.unit,
        timestamp=datetime.now()
    )
    
    success = iot_hardware.add_sensor_reading(sensor_reading)
    
    return {
        "success": success,
        "device_id": reading.device_id,
        "sensor_type": reading.sensor_type,
        "message": "Reading recorded" if success else "Failed to record reading"
    }

@app.get("/iot/field-conditions")
async def get_current_field_conditions():
    """Get current field conditions from all IoT sensors"""
    conditions = iot_hardware.get_field_conditions()
    
    if not conditions:
        raise HTTPException(status_code=404, detail="No sensor data available")
    
    return {
        "timestamp": conditions.timestamp.isoformat(),
        "temperature": conditions.temperature,
        "humidity": conditions.humidity,
        "soil_moisture": conditions.soil_moisture,
        "leaf_wetness": conditions.leaf_wetness,
        "wind_speed": conditions.wind_speed,
        "rainfall_24h": conditions.rainfall_24h
    }

@app.post("/iot/spray/recommend")
async def recommend_spray_timing(
    disease_name: str,
    conditions: EnvironmentalConditionsInput
):
    """Get automated spray timing recommendation"""
    field_conditions = EnvironmentalData(
        temperature=conditions.temperature,
        humidity=conditions.humidity,
        rainfall=conditions.rainfall,
        soil_moisture=conditions.soil_moisture,
        wind_speed=conditions.wind_speed,
        leaf_wetness_hours=conditions.leaf_wetness_hours
    )
    
    recommendation, description, action_items = iot_hardware.recommend_spray_timing(
        disease_name,
        field_conditions
    )
    
    return {
        "disease": disease_name,
        "recommendation": recommendation.value,
        "description": description,
        "action_items": action_items
    }

@app.post("/iot/spray/schedule")
async def schedule_automated_spray(request: SprayScheduleRequest):
    """Schedule automated spray on smart sprayer device"""
    result = iot_hardware.schedule_automated_spray(
        request.device_id,
        request.disease_name,
        request.chemical_name,
        request.dosage_liters,
        request.target_area_hectares
    )
    
    return result

@app.get("/iot/advisory/display/{device_id}")
async def activate_advisory_display(
    device_id: str,
    title: str,
    advisory_text: str,
    severity_color: str = "#FF6600",
    priority_level: int = 2
):
    """Activate advisory display device"""
    result = iot_hardware.activate_advisory_display(
        device_id,
        title,
        advisory_text,
        severity_color,
        priority_level
    )
    
    return result

@app.get("/iot/devices/status")
async def get_iot_devices_status():
    """Get status of all registered IoT devices"""
    return iot_hardware.get_device_status_report()

@app.get("/iot/analysis/trends")
async def analyze_sensor_trends(days: int = 7):
    """Analyze historical sensor data trends"""
    return iot_hardware.analyze_trend(days)
@app.post("/gemini")
async def get_gemini_advisory(request: GeminiRequest):
    try:
        return generate_crop_advisory(request.disease)

    except Exception as e:
        return {
            "description": f"Error generating advisory: {str(e)}",
            "symptoms": "",
            "causes": "",
            "severity": "",
            "organic_treatment": "",
            "chemical_treatment": "",
            "prevention": "",
            "irrigation": "",
            "nutrient_management": "",
            "environmental_conditions": "",
            "action_plan": ""
        }
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)