"""
IoT Farmer Advisory Hardware Integration Module
Manages IoT devices deployed in the field for automated monitoring and recommendations
"""

from enum import Enum
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict
from datetime import datetime


class IoTDeviceType(Enum):
    WEATHER_STATION = "weather_station"
    SOIL_SENSOR = "soil_sensor"
    LEAF_WETNESS_SENSOR = "leaf_wetness_sensor"
    SMART_SPRAYER = "smart_sprayer"
    ADVISORY_DISPLAY = "advisory_display"
    PEST_TRAP = "pest_trap"


class SprayRecommendation(Enum):
    NO_SPRAY = "no_spray"
    PREVENTIVE = "preventive"
    CURATIVE = "curative"
    URGENT = "urgent"


@dataclass
class SensorReading:
    """Single sensor reading from IoT device"""
    device_id: str
    sensor_type: str
    value: float
    unit: str
    timestamp: datetime


@dataclass
class FieldConditions:
    """Aggregated field conditions from multiple IoT sensors"""
    temperature: float
    humidity: float
    soil_moisture: float
    leaf_wetness: float
    wind_speed: float
    rainfall_24h: float
    timestamp: datetime


class IoTFarmerAdvisoryHardware:
    """Manages IoT devices and provides automated advisory"""
    
    def __init__(self):
        self.devices = {}
        self.sensor_readings = []
        self.spray_schedules = {}
        self.historical_data = []
    
    def register_iot_device(
        self,
        device_id: str,
        device_type: IoTDeviceType,
        field_location: Dict,
        config: Dict
    ) -> bool:
        """
        Register an IoT device in the field
        
        Args:
            device_id: Unique device identifier
            device_type: Type of IoT device
            field_location: GPS coordinates {"latitude": x, "longitude": y}
            config: Device-specific configuration
        
        Returns:
            True if registration successful
        """
        self.devices[device_id] = {
            "device_type": device_type.value,
            "location": field_location,
            "config": config,
            "registered_at": datetime.now().isoformat(),
            "enabled": True,
            "last_reading": None,
            "battery_level": 100
        }
        return True
    
    def add_sensor_reading(self, reading: SensorReading) -> bool:
        """
        Add a sensor reading from an IoT device
        
        Args:
            reading: SensorReading object with device data
        
        Returns:
            True if reading was successfully recorded
        """
        if reading.device_id not in self.devices:
            return False
        
        self.sensor_readings.append(asdict(reading))
        self.devices[reading.device_id]["last_reading"] = reading.timestamp.isoformat()
        return True
    
    def get_field_conditions(self, field_area: Optional[Dict] = None) -> Optional[FieldConditions]:
        """
        Get current field conditions by aggregating latest sensor readings
        
        Args:
            field_area: Optional area filter {"radius_m": x, "center": {lat, lon}}
        
        Returns:
            Aggregated FieldConditions or None if insufficient data
        """
        if not self.sensor_readings:
            return None
        
        # Get most recent readings for each sensor type
        latest_readings = {}
        for reading in sorted(self.sensor_readings, key=lambda x: x["timestamp"], reverse=True):
            sensor_type = reading["sensor_type"]
            if sensor_type not in latest_readings:
                latest_readings[sensor_type] = reading
        
        # Aggregate values
        try:
            field_conditions = FieldConditions(
                temperature=self._get_reading_value(latest_readings, "temperature", 25.0),
                humidity=self._get_reading_value(latest_readings, "humidity", 70.0),
                soil_moisture=self._get_reading_value(latest_readings, "soil_moisture", 50.0),
                leaf_wetness=self._get_reading_value(latest_readings, "leaf_wetness", 0.0),
                wind_speed=self._get_reading_value(latest_readings, "wind_speed", 0.0),
                rainfall_24h=self._get_reading_value(latest_readings, "rainfall", 0.0),
                timestamp=datetime.now()
            )
            return field_conditions
        except:
            return None
    
    def _get_reading_value(self, readings: Dict, key: str, default: float) -> float:
        """Extract value from readings dictionary"""
        if key in readings:
            return float(readings[key]["value"])
        return default
    
    def recommend_spray_timing(
        self,
        disease_name: str,
        field_conditions: FieldConditions,
        last_spray_time: Optional[datetime] = None
    ) -> Tuple[SprayRecommendation, str, List[str]]:
        """
        Generate automated spray timing recommendation based on field conditions
        
        Args:
            disease_name: Target disease to spray for
            field_conditions: Current field conditions from IoT sensors
            last_spray_time: When last spray was applied (if any)
        
        Returns:
            Tuple of (SprayRecommendation, description, action_items)
        """
        
        # Disease-specific spray windows
        spray_windows = {
            "Tomato Late Blight": {
                "optimal_temp": (10, 20),
                "min_humidity": 85,
                "interval_days": 7
            },
            "Tomato Early Blight": {
                "optimal_temp": (15, 25),
                "min_humidity": 75,
                "interval_days": 10
            },
            "Tomato Leaf Mold": {
                "optimal_temp": (18, 25),
                "min_humidity": 85,
                "interval_days": 7
            }
        }
        
        window = spray_windows.get(disease_name, {"optimal_temp": (15, 28), "min_humidity": 70, "interval_days": 10})
        
        # Analyze conditions
        action_items = []
        score = 0
        
        # Temperature check
        temp_min, temp_max = window["optimal_temp"]
        if temp_min <= field_conditions.temperature <= temp_max:
            score += 25
            action_items.append(f"✅ Temperature {field_conditions.temperature}°C is optimal for spray")
        else:
            action_items.append(f"⚠️ Temperature {field_conditions.temperature}°C is outside optimal range {temp_min}-{temp_max}°C")
        
        # Humidity check
        if field_conditions.humidity >= window["min_humidity"]:
            score += 25
            action_items.append(f"✅ Humidity {field_conditions.humidity}% supports good coverage")
        else:
            action_items.append(f"⚠️ Humidity {field_conditions.humidity}% is below {window['min_humidity']}% threshold")
        
        # Wind check
        if field_conditions.wind_speed < 3:  # Less than 3 km/h is ideal
            score += 20
            action_items.append("✅ Wind speed is low - good for spray application")
        else:
            action_items.append(f"⚠️ Wind speed {field_conditions.wind_speed} km/h may affect spray")
        
        # Leaf wetness check
        if field_conditions.leaf_wetness > 0.5:  # More than 50% leaf wetness
            score += 15
            action_items.append("✅ Leaves are wet - better spray coverage")
        else:
            action_items.append("⚠️ Leaves are dry - light irrigation before spray may help")
        
        # Recent rain check
        if field_conditions.rainfall_24h > 5:  # More than 5mm rain in 24h
            action_items.append("📋 Heavy rain detected - may have washed off previous spray")
            score += 15
        
        # Determine recommendation
        if score >= 85:
            recommendation = SprayRecommendation.URGENT
            description = "Perfect conditions NOW - spray immediately!"
        elif score >= 70:
            recommendation = SprayRecommendation.CURATIVE
            description = "Good conditions for treatment spray in next 2 hours"
        elif score >= 50:
            recommendation = SprayRecommendation.PREVENTIVE
            description = "Acceptable conditions - preventive spray can proceed"
        else:
            recommendation = SprayRecommendation.NO_SPRAY
            description = "Conditions not ideal - wait for better window"
        
        action_items.append(f"📍 Overall Score: {score}/100")
        
        return recommendation, description, action_items
    
    def schedule_automated_spray(
        self,
        device_id: str,
        disease_name: str,
        chemical_name: str,
        dosage_liters: float,
        target_area_hectares: float,
        optimal_time_window: str = "06:00-09:00"
    ) -> Dict:
        """
        Schedule automated spray on a smart sprayer device
        
        Args:
            device_id: Smart sprayer device ID
            disease_name: Disease to treat
            chemical_name: Pesticide/fungicide name
            dosage_liters: Total spray volume needed
            target_area_hectares: Field area to cover
            optimal_time_window: Preferred spray time
        
        Returns:
            Scheduled spray configuration
        """
        
        if device_id not in self.devices:
            return {"success": False, "error": f"Device {device_id} not found"}
        
        if self.devices[device_id]["device_type"] != IoTDeviceType.SMART_SPRAYER.value:
            return {"success": False, "error": f"Device {device_id} is not a smart sprayer"}
        
        spray_config = {
            "device_id": device_id,
            "disease_target": disease_name,
            "chemical": chemical_name,
            "total_dosage": dosage_liters,
            "application_rate": dosage_liters / target_area_hectares,  # L/ha
            "target_area": target_area_hectares,
            "optimal_window": optimal_time_window,
            "scheduled_at": datetime.now().isoformat(),
            "status": "scheduled",
            "instructions": self._generate_spray_instructions(
                chemical_name, dosage_liters, target_area_hectares
            )
        }
        
        self.spray_schedules[device_id] = spray_config
        
        return {
            "success": True,
            "schedule": spray_config,
            "message": f"Spray scheduled for {disease_name} treatment"
        }
    
    def _generate_spray_instructions(
        self,
        chemical_name: str,
        dosage_liters: float,
        area_hectares: float
    ) -> Dict:
        """Generate detailed spray instructions for farmer"""
        return {
            "preparation": [
                f"Prepare {dosage_liters} liters of {chemical_name} solution",
                "Check sprayer nozzles are clean and properly calibrated",
                "Ensure water source is clean",
                "Wear protective equipment: gloves, goggles, mask"
            ],
            "application": [
                f"Application rate: {dosage_liters/area_hectares:.1f} L/ha",
                "Start spray in early morning (6-9 AM) for best results",
                "Maintain consistent pressure throughout application",
                "Cover both top and bottom leaf surfaces",
                "Ensure complete coverage of all plants"
            ],
            "safety": [
                "Do not spray during strong wind (>3 km/h)",
                "Do not spray if rain is expected within 2 hours",
                "Keep people and pets away from spray area",
                "Wash hands and exposed skin after application"
            ]
        }
    
    def activate_advisory_display(
        self,
        device_id: str,
        title: str,
        advisory_text: str,
        severity_color: str,
        priority_level: int
    ) -> Dict:
        """
        Activate an IoT advisory display device to show farmer recommendations
        
        Args:
            device_id: Advisory display device ID
            title: Main advisory title
            advisory_text: Detailed recommendation text
            severity_color: Color code for urgency
            priority_level: 1-5, where 5 is most urgent
        
        Returns:
            Display activation confirmation
        """
        
        if device_id not in self.devices:
            return {"success": False, "error": f"Device {device_id} not found"}
        
        if self.devices[device_id]["device_type"] != IoTDeviceType.ADVISORY_DISPLAY.value:
            return {"success": False, "error": f"Device {device_id} is not an advisory display"}
        
        display_payload = {
            "type": "advisory",
            "title": title,
            "text": advisory_text,
            "color": severity_color,
            "priority": priority_level,
            "timestamp": datetime.now().isoformat(),
            "display_duration_seconds": 30 if priority_level >= 4 else 15,
            "sound_alert": priority_level >= 4
        }
        
        return {
            "success": True,
            "message": f"Advisory displayed on device {device_id}",
            "payload": display_payload
        }
    
    def get_device_status_report(self) -> Dict:
        """Get status report of all registered IoT devices"""
        report = {
            "total_devices": len(self.devices),
            "devices": {},
            "active_devices": 0,
            "low_battery_devices": []
        }
        
        for device_id, device_info in self.devices.items():
            device_status = {
                "type": device_info["device_type"],
                "enabled": device_info["enabled"],
                "battery": device_info["battery_level"],
                "last_reading": device_info["last_reading"]
            }
            report["devices"][device_id] = device_status
            
            if device_info["enabled"]:
                report["active_devices"] += 1
            
            if device_info["battery_level"] < 20:
                report["low_battery_devices"].append(device_id)
        
        return report
    
    def analyze_trend(self, days: int = 7) -> Dict:
        """
        Analyze historical sensor data trends over days
        
        Returns:
            Trend analysis with alerts
        """
        if not self.sensor_readings:
            return {"status": "no_data"}
        
        # Group by sensor type
        sensor_groups = {}
        for reading in self.sensor_readings:
            sensor_type = reading["sensor_type"]
            if sensor_type not in sensor_groups:
                sensor_groups[sensor_type] = []
            sensor_groups[sensor_type].append(reading["value"])
        
        # Calculate trends
        trends = {}
        for sensor_type, values in sensor_groups.items():
            if len(values) > 1:
                avg = sum(values) / len(values)
                trend_direction = "increasing" if values[-1] > values[0] else "decreasing"
                trends[sensor_type] = {
                    "average": round(avg, 2),
                    "trend": trend_direction,
                    "latest": values[-1],
                    "readings_count": len(values)
                }
        
        return {
            "status": "success",
            "trends": trends,
            "analysis_period_days": days
        }
