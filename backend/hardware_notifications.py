"""
Hardware Notification Module
Manages notifications across multiple hardware devices (browser, SMS, email, IoT)
"""

from enum import Enum
from typing import Dict, List, Optional
from dataclasses import dataclass
from datetime import datetime


class NotificationChannel(Enum):
    BROWSER_PUSH = "browser_push"
    EMAIL = "email"
    SMS = "sms"
    IOT_DEVICE = "iot_device"
    WEBHOOK = "webhook"


class NotificationPriority(Enum):
    LOW = 1
    MEDIUM = 2
    HIGH = 3
    CRITICAL = 4


@dataclass
class NotificationPayload:
    """Structure for notification data"""
    channel: NotificationChannel
    title: str
    message: str
    priority: NotificationPriority
    action_url: Optional[str] = None
    image_url: Optional[str] = None
    device_id: Optional[str] = None
    timestamp: Optional[datetime] = None


class HardwareNotificationManager:
    """Manages notifications across different hardware devices"""
    
    def __init__(self):
        self.registered_devices = {}
        self.notification_history = []
    
    def register_device(
        self,
        device_id: str,
        device_type: str,
        channels: List[NotificationChannel],
        config: Dict
    ) -> bool:
        """
        Register a hardware device for notifications
        
        Args:
            device_id: Unique device identifier
            device_type: Type of device (mobile, iot_display, webhook_endpoint, etc.)
            channels: List of notification channels to use
            config: Device-specific configuration (tokens, endpoints, addresses)
        
        Returns:
            True if registration successful
        """
        self.registered_devices[device_id] = {
            "device_type": device_type,
            "channels": channels,
            "config": config,
            "registered_at": datetime.now().isoformat(),
            "enabled": True
        }
        return True
    
    def send_notification(
        self,
        device_id: str,
        title: str,
        message: str,
        priority: NotificationPriority = NotificationPriority.MEDIUM,
        action_url: Optional[str] = None,
        image_url: Optional[str] = None
    ) -> Dict:
        """
        Send notification to a registered device
        
        Args:
            device_id: Target device ID
            title: Notification title
            message: Notification message
            priority: Notification priority level
            action_url: Optional URL for user action
            image_url: Optional image/icon URL
        
        Returns:
            Dict with delivery status
        """
        
        if device_id not in self.registered_devices:
            return {"success": False, "error": f"Device {device_id} not registered"}
        
        device = self.registered_devices[device_id]
        if not device["enabled"]:
            return {"success": False, "error": f"Device {device_id} is disabled"}
        
        results = {}
        
        for channel in device["channels"]:
            result = self._send_via_channel(
                channel=channel,
                device=device,
                title=title,
                message=message,
                priority=priority,
                action_url=action_url,
                image_url=image_url
            )
            results[channel.value] = result
        
        # Log notification
        self.notification_history.append({
            "device_id": device_id,
            "title": title,
            "message": message,
            "priority": priority.name,
            "timestamp": datetime.now().isoformat(),
            "results": results
        })
        
        return {
            "success": all(r["success"] for r in results.values()),
            "device_id": device_id,
            "channels": results
        }
    
    def _send_via_channel(
        self,
        channel: NotificationChannel,
        device: Dict,
        title: str,
        message: str,
        priority: NotificationPriority,
        action_url: Optional[str] = None,
        image_url: Optional[str] = None
    ) -> Dict:
        """Send notification via specific channel"""
        
        try:
            if channel == NotificationChannel.BROWSER_PUSH:
                return self._send_browser_push(device, title, message, priority, action_url, image_url)
            elif channel == NotificationChannel.EMAIL:
                return self._send_email(device, title, message, priority, action_url)
            elif channel == NotificationChannel.SMS:
                return self._send_sms(device, title, message, priority)
            elif channel == NotificationChannel.IOT_DEVICE:
                return self._send_iot_device(device, title, message, priority, image_url)
            elif channel == NotificationChannel.WEBHOOK:
                return self._send_webhook(device, title, message, priority, action_url)
        except Exception as e:
            return {"success": False, "error": str(e)}
        
        return {"success": False, "error": "Unknown channel"}
    
    def _send_browser_push(
        self,
        device: Dict,
        title: str,
        message: str,
        priority: NotificationPriority,
        action_url: Optional[str],
        image_url: Optional[str]
    ) -> Dict:
        """Send browser push notification using Web Push API"""
        config = device["config"]
        
        # In production, use: python-firebase-admin or pywebpush
        # This is a simulation
        payload = {
            "title": title,
            "body": message,
            "icon": image_url or "/logo.png",
            "badge": "/badge.png",
            "tag": "disease-alert",
            "requireInteraction": priority in [NotificationPriority.HIGH, NotificationPriority.CRITICAL],
            "actions": [
                {"action": "view", "title": "View Details", "icon": "/check.png"},
                {"action": "dismiss", "title": "Dismiss", "icon": "/x.png"}
            ]
        }
        
        # In real implementation, send to Firebase Cloud Messaging or Web Push service
        return {
            "success": True,
            "message": f"Browser push sent to {device['device_type']}",
            "payload": payload
        }
    
    def _send_email(
        self,
        device: Dict,
        title: str,
        message: str,
        priority: NotificationPriority,
        action_url: Optional[str]
    ) -> Dict:
        """Send email notification"""
        config = device["config"]
        email = config.get("email_address")
        
        if not email:
            return {"success": False, "error": "No email address configured"}
        
        # In production, use: smtplib, sendgrid, mailgun, etc.
        # This is a simulation
        email_content = f"""
        <h2>{title}</h2>
        <p>{message}</p>
        <p>Priority: {priority.name}</p>
        {f'<a href="{action_url}">View Details</a>' if action_url else ''}
        """
        
        return {
            "success": True,
            "message": f"Email queued to {email}",
            "recipient": email
        }
    
    def _send_sms(
        self,
        device: Dict,
        title: str,
        message: str,
        priority: NotificationPriority
    ) -> Dict:
        """Send SMS notification"""
        config = device["config"]
        phone = config.get("phone_number")
        
        if not phone:
            return {"success": False, "error": "No phone number configured"}
        
        # Shorten message for SMS (160 chars)
        sms_text = f"[{priority.name}] {title}: {message}"[:160]
        
        # In production, use: twilio, nexmo, aws-sns, etc.
        # This is a simulation
        return {
            "success": True,
            "message": f"SMS queued to {phone}",
            "recipient": phone,
            "text": sms_text
        }
    
    def _send_iot_device(
        self,
        device: Dict,
        title: str,
        message: str,
        priority: NotificationPriority,
        image_url: Optional[str]
    ) -> Dict:
        """Send notification to IoT hardware device (display, LED, etc.)"""
        config = device["config"]
        device_endpoint = config.get("endpoint")
        device_token = config.get("device_token")
        
        if not device_endpoint:
            return {"success": False, "error": "No IoT endpoint configured"}
        
        # Payload for IoT device (MQTT, HTTP endpoint, WebSocket, etc.)
        payload = {
            "type": "alert",
            "title": title,
            "message": message,
            "priority": priority.value,
            "image": image_url,
            "severity_color": self._get_color_for_priority(priority),
            "led_pattern": self._get_led_pattern(priority),
            "sound": priority in [NotificationPriority.HIGH, NotificationPriority.CRITICAL]
        }
        
        # In production: send via MQTT, HTTP POST to device, or WebSocket
        return {
            "success": True,
            "message": f"IoT notification sent to {config.get('device_name', 'IoT Device')}",
            "payload": payload,
            "endpoint": device_endpoint
        }
    
    def _send_webhook(
        self,
        device: Dict,
        title: str,
        message: str,
        priority: NotificationPriority,
        action_url: Optional[str]
    ) -> Dict:
        """Send notification via webhook (3rd party integrations)"""
        config = device["config"]
        webhook_url = config.get("webhook_url")
        
        if not webhook_url:
            return {"success": False, "error": "No webhook URL configured"}
        
        payload = {
            "title": title,
            "message": message,
            "priority": priority.name,
            "timestamp": datetime.now().isoformat(),
            "action_url": action_url
        }
        
        # In production: use requests.post(webhook_url, json=payload)
        return {
            "success": True,
            "message": f"Webhook payload sent",
            "endpoint": webhook_url
        }
    
    def _get_color_for_priority(self, priority: NotificationPriority) -> str:
        """Get color code for LED/display based on priority"""
        colors = {
            NotificationPriority.LOW: "#00FF00",       # Green
            NotificationPriority.MEDIUM: "#FFFF00",    # Yellow
            NotificationPriority.HIGH: "#FF6600",      # Orange
            NotificationPriority.CRITICAL: "#FF0000"   # Red
        }
        return colors.get(priority, "#FFFFFF")
    
    def _get_led_pattern(self, priority: NotificationPriority) -> str:
        """Get LED blinking pattern for priority"""
        patterns = {
            NotificationPriority.LOW: "steady",
            NotificationPriority.MEDIUM: "slow_blink",
            NotificationPriority.HIGH: "fast_blink",
            NotificationPriority.CRITICAL: "rapid_blink"
        }
        return patterns.get(priority, "steady")
    
    def get_notification_history(self, device_id: Optional[str] = None, limit: int = 50) -> List[Dict]:
        """Retrieve notification history"""
        if device_id:
            return [n for n in self.notification_history if n["device_id"] == device_id][-limit:]
        return self.notification_history[-limit:]
    
    def disable_device(self, device_id: str) -> bool:
        """Disable notifications for a device"""
        if device_id in self.registered_devices:
            self.registered_devices[device_id]["enabled"] = False
            return True
        return False
    
    def enable_device(self, device_id: str) -> bool:
        """Enable notifications for a device"""
        if device_id in self.registered_devices:
            self.registered_devices[device_id]["enabled"] = True
            return True
        return False
