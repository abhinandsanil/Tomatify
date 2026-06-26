"""
Severity Estimation Module
Calculates disease severity based on confidence score and disease characteristics
"""

from enum import Enum
from typing import Tuple


class SeverityLevel(Enum):
    LOW = "Low"
    MODERATE = "Moderate"
    HIGH = "High"
    CRITICAL = "Critical"


class DiseaseSeverity:
    """Maps diseases to their inherent severity characteristics"""
    
    # Disease severity baseline (how severe is this disease typically)
    DISEASE_SEVERITY_MAP = {
        "Tomato Bacterial spot": {"baseline": 0.65, "description": "Bacterial disease causing spotting, spreads quickly"},
        "Tomato Early Blight": {"baseline": 0.70, "description": "Fungal disease affecting lower leaves, progressive"},
        "Tomato Healthy": {"baseline": 0.0, "description": "No disease present"},
        "Tomato Late Blight": {"baseline": 0.95, "description": "Highly destructive fungal disease, rapid progression"},
        "Tomato Leaf Mold": {"baseline": 0.60, "description": "Fungal disease favoring humid conditions"},
        "Tomato Mosaic Virus": {"baseline": 0.75, "description": "Viral disease, systemic infection"},
        "Tomato Septoria Leaf Spot": {"baseline": 0.60, "description": "Fungal disease with small circular lesions"},
        "Tomato Spider mites": {"baseline": 0.50, "description": "Pest damage causing stippling and yellowing"},
        "Tomato Target spot": {"baseline": 0.65, "description": "Fungal disease with concentric ring patterns"},
        "Tomato Yellow Leaf Curl virus": {"baseline": 0.85, "description": "Severe viral disease causing leaf curling"}
    }
    
    @staticmethod
    def estimate_severity(disease_name: str, confidence: float) -> Tuple[SeverityLevel, float, str]:
        """
        Estimate disease severity based on disease type and confidence score
        
        Args:
            disease_name: Name of the detected disease
            confidence: Model confidence score (0-1)
        
        Returns:
            Tuple of (SeverityLevel, severity_score (0-1), description)
        """
        
        # Handle healthy plants
        if disease_name == "Tomato Healthy":
            return SeverityLevel.LOW, 0.0, "Plant is healthy with no visible disease"
        
        # Get disease baseline severity
        disease_info = DiseaseSeverity.DISEASE_SEVERITY_MAP.get(
            disease_name, 
            {"baseline": 0.5, "description": "Unknown disease"}
        )
        
        baseline = disease_info["baseline"]
        
        # Calculate combined severity score
        # Confidence affects the urgency: higher confidence = higher severity
        # (because we're more certain about the diagnosis)
        severity_score = (baseline * 0.6) + (confidence * 0.4)
        severity_score = min(1.0, max(0.0, severity_score))  # Clamp to [0, 1]
        
        # Determine severity level based on score
        if severity_score < 0.35:
            severity_level = SeverityLevel.LOW
        elif severity_score < 0.60:
            severity_level = SeverityLevel.MODERATE
        elif severity_score < 0.80:
            severity_level = SeverityLevel.HIGH
        else:
            severity_level = SeverityLevel.CRITICAL
        
        description = disease_info["description"]
        
        return severity_level, severity_score, description
    
    @staticmethod
    def get_urgency_action(severity_level: SeverityLevel) -> str:
        """Get recommended action based on severity level"""
        actions = {
            SeverityLevel.LOW: "Monitor the plant regularly. Implement preventive measures.",
            SeverityLevel.MODERATE: "Apply recommended treatments within 2-3 days. Monitor closely.",
            SeverityLevel.HIGH: "Apply treatments immediately. Increase monitoring frequency.",
            SeverityLevel.CRITICAL: "URGENT: Apply treatments today. Isolate affected plants if possible. Consider consulting an agronomist."
        }
        return actions.get(severity_level, "No action data available")
