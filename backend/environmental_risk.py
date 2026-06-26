"""
Environmental Risk Prediction Module
Analyzes weather and field conditions to predict disease outbreak risk
"""

from typing import Dict, List, Tuple, Optional
from dataclasses import dataclass
from enum import Enum


class RiskLevel(Enum):
    VERY_LOW = "Very Low"
    LOW = "Low"
    MODERATE = "Moderate"
    HIGH = "High"
    VERY_HIGH = "Very High"


@dataclass
class EnvironmentalData:
    """Stores environmental/weather conditions"""
    temperature: float  # Celsius
    humidity: float  # Percentage (0-100)
    rainfall: float  # mm
    soil_moisture: Optional[float] = None  # Percentage (0-100)
    wind_speed: Optional[float] = None  # km/h
    leaf_wetness_hours: Optional[float] = None  # hours


class EnvironmentalRiskPredictor:
    """Predicts disease outbreak risk based on environmental conditions"""
    
    # Optimal disease conditions (temperature, humidity ranges)
    DISEASE_CONDITIONS = {
        "Tomato Bacterial spot": {
            "optimal_temp": (20, 30),
            "optimal_humidity": (80, 95),
            "requires_wetness": True,
            "risk_multiplier": 0.8
        },
        "Tomato Early Blight": {
            "optimal_temp": (15, 25),
            "optimal_humidity": (70, 90),
            "requires_wetness": True,
            "risk_multiplier": 0.75
        },
        "Tomato Late Blight": {
            "optimal_temp": (10, 20),
            "optimal_humidity": (85, 100),
            "requires_wetness": True,
            "risk_multiplier": 0.95
        },
        "Tomato Leaf Mold": {
            "optimal_temp": (18, 25),
            "optimal_humidity": (80, 95),
            "requires_wetness": True,
            "risk_multiplier": 0.9
        },
        "Tomato Mosaic Virus": {
            "optimal_temp": (20, 30),
            "optimal_humidity": (60, 80),
            "requires_wetness": False,
            "risk_multiplier": 0.5
        },
        "Tomato Septoria Leaf Spot": {
            "optimal_temp": (15, 25),
            "optimal_humidity": (75, 90),
            "requires_wetness": True,
            "risk_multiplier": 0.7
        },
        "Tomato Spider mites": {
            "optimal_temp": (25, 35),
            "optimal_humidity": (40, 60),
            "requires_wetness": False,
            "risk_multiplier": 0.6
        },
        "Tomato Target spot": {
            "optimal_temp": (20, 28),
            "optimal_humidity": (80, 95),
            "requires_wetness": True,
            "risk_multiplier": 0.75
        },
        "Tomato Yellow Leaf Curl virus": {
            "optimal_temp": (25, 32),
            "optimal_humidity": (50, 70),
            "requires_wetness": False,
            "risk_multiplier": 0.85
        }
    }
    
    @staticmethod
    def predict_disease_risk(
        disease_name: str,
        env_data: EnvironmentalData
    ) -> Tuple[RiskLevel, float, str, List[str]]:
        """
        Predict risk of disease spread based on environmental conditions
        
        Args:
            disease_name: Name of the disease
            env_data: Environmental conditions
        
        Returns:
            Tuple of (RiskLevel, risk_score (0-1), description, recommendations)
        """
        
        if disease_name not in EnvironmentalRiskPredictor.DISEASE_CONDITIONS:
            return RiskLevel.MODERATE, 0.5, "Unknown disease", []
        
        conditions = EnvironmentalRiskPredictor.DISEASE_CONDITIONS[disease_name]
        risk_score = 0.0
        risk_factors = []
        
        # Temperature factor (0-1, max at optimal temp)
        temp_min, temp_max = conditions["optimal_temp"]
        temp_factor = EnvironmentalRiskPredictor._calculate_range_factor(
            env_data.temperature, temp_min, temp_max
        )
        risk_score += temp_factor * 0.35
        if temp_factor > 0.7:
            risk_factors.append(f"Temperature ({env_data.temperature}°C) is favorable for disease")
        
        # Humidity factor (0-1, max at optimal humidity)
        humidity_min, humidity_max = conditions["optimal_humidity"]
        humidity_factor = EnvironmentalRiskPredictor._calculate_range_factor(
            env_data.humidity, humidity_min, humidity_max
        )
        risk_score += humidity_factor * 0.35
        if humidity_factor > 0.7:
            risk_factors.append(f"Humidity ({env_data.humidity}%) is favorable for disease")
        
        # Leaf wetness factor
        if conditions["requires_wetness"]:
            wetness_factor = 0.0
            if env_data.leaf_wetness_hours and env_data.leaf_wetness_hours > 8:
                wetness_factor = min(1.0, env_data.leaf_wetness_hours / 24)
                risk_factors.append(f"High leaf wetness ({env_data.leaf_wetness_hours}h) increases infection risk")
            elif env_data.rainfall > 2:  # More than 2mm rain
                wetness_factor = min(1.0, (env_data.rainfall / 10))
                risk_factors.append(f"Recent rainfall ({env_data.rainfall}mm) creates wet conditions")
            
            risk_score += wetness_factor * 0.30
        else:
            risk_score += 0.15  # Base score for diseases not dependent on wetness
        
        # Apply disease-specific multiplier
        risk_score *= conditions["risk_multiplier"]
        risk_score = min(1.0, max(0.0, risk_score))
        
        # Determine risk level
        if risk_score < 0.20:
            risk_level = RiskLevel.VERY_LOW
        elif risk_score < 0.40:
            risk_level = RiskLevel.LOW
        elif risk_score < 0.60:
            risk_level = RiskLevel.MODERATE
        elif risk_score < 0.80:
            risk_level = RiskLevel.HIGH
        else:
            risk_level = RiskLevel.VERY_HIGH
        
        # Generate recommendations
        recommendations = EnvironmentalRiskPredictor._generate_recommendations(
            disease_name, risk_level, env_data, conditions
        )
        
        description = f"Disease spread risk is {risk_level.value} based on current environmental conditions"
        
        return risk_level, risk_score, description, recommendations
    
    @staticmethod
    def _calculate_range_factor(value: float, min_val: float, max_val: float) -> float:
        """Calculate how close a value is to optimal range (0-1, where 1 is optimal)"""
        if min_val <= value <= max_val:
            # Within optimal range
            mid = (min_val + max_val) / 2
            range_size = (max_val - min_val) / 2
            return 1.0 - (abs(value - mid) / range_size) * 0.5
        else:
            # Outside optimal range - calculate how far
            if value < min_val:
                distance = min_val - value
                max_distance = min_val
            else:
                distance = value - max_val
                max_distance = 100 - max_val
            
            factor = max(0.0, 1.0 - (distance / max_distance))
            return factor ** 2
    
    @staticmethod
    def _generate_recommendations(
        disease_name: str,
        risk_level: RiskLevel,
        env_data: EnvironmentalData,
        conditions: Dict
    ) -> List[str]:
        """Generate farmer-friendly recommendations"""
        recommendations = []
        
        if risk_level in [RiskLevel.HIGH, RiskLevel.VERY_HIGH]:
            recommendations.append(f"⚠️ HIGH RISK: Conditions are favorable for {disease_name}")
            recommendations.append("🔍 Inspect plants daily for early symptoms")
            recommendations.append("💧 Avoid overhead irrigation (promotes leaf wetness)")
            recommendations.append("🌬️ Ensure good air circulation - prune lower foliage if needed")
            recommendations.append("🚫 Remove affected leaves immediately to prevent spread")
        
        if env_data.humidity > 85:
            recommendations.append("💨 High humidity detected: Improve air circulation and reduce leaf wetness")
            recommendations.append("⏰ Water early morning (6-8 AM) only, not in evening")
        
        if conditions["requires_wetness"] and env_data.rainfall > 5:
            recommendations.append("🌧️ Recent heavy rain: Monitor closely for 7-10 days for disease development")
            recommendations.append("🛡️ Consider preventive fungicide/bactericide application if not already done")
        
        if env_data.temperature in (15, 25):
            recommendations.append("🌡️ Temperature is optimal for disease - vigilance is critical")
        
        if risk_level == RiskLevel.VERY_LOW:
            recommendations.append("✅ Current conditions are unfavorable for disease spread")
            recommendations.append("📋 Maintain regular preventive maintenance routines")
        
        return recommendations if recommendations else ["Continue monitoring plant health regularly"]
    
    @staticmethod
    def forecast_weekly_risk(
        disease_name: str,
        daily_forecasts: List[EnvironmentalData]
    ) -> Dict:
        """
        Forecast disease risk for the next 7 days
        
        Args:
            disease_name: Disease to forecast for
            daily_forecasts: List of 7 days of environmental forecasts
        
        Returns:
            Dictionary with daily risk assessments
        """
        forecast_results = {}
        
        for day_num, env_data in enumerate(daily_forecasts, 1):
            risk_level, risk_score, _, recommendations = EnvironmentalRiskPredictor.predict_disease_risk(
                disease_name, env_data
            )
            forecast_results[f"day_{day_num}"] = {
                "risk_level": risk_level.value,
                "risk_score": round(risk_score, 2),
                "temperature": env_data.temperature,
                "humidity": env_data.humidity,
                "rainfall": env_data.rainfall,
                "top_concern": recommendations[0] if recommendations else "Monitor"
            }
        
        return forecast_results
