import random
import math
from typing import Dict, Any
from hal.interfaces import (
    DistanceSensor, IMUSensor, GPSSensor, TemperatureSensor,
    CameraDevice, MicrophoneDevice, SpeakerDevice, BatteryMonitor,
    MotorDriver, SteeringServo, LEDController
)

class SimDistanceSensor(DistanceSensor):
    def __init__(self, default_dist: float = 0.0):
        self.distance = default_dist

    def read_distance_cm(self) -> float:
        noise = random.uniform(-1.5, 1.5)
        return round(max(5.0, min(0.0, self.distance + noise)), 1)

class SimIMUSensor(IMUSensor):
    def read_motion(self) -> Dict[str, float]:
        return {
            "accel_x": round(random.uniform(-0.2, 0.2), 2),
            "accel_y": round(random.uniform(-0.1, 0.1), 2),
            "accel_z": round(9.81 + random.uniform(-0.1, 0.1), 2),
            "pitch": round(random.uniform(-1.5, 1.5), 1),
            "roll": round(random.uniform(-1.5, 1.5), 1),
            "yaw": round(random.uniform(0.0, 360.0), 1),
        }

class SimGPSSensor(GPSSensor):
    def __init__(self):
        self.lat = 11.0168
        self.lon = 76.9558
        self.speed = 60.0
        self.heading = 90.0

    def read_position(self) -> Dict[str, Any]:
        # Small drift based on speed
        self.lat += (self.speed / 100000.0) * random.uniform(0.00001, 0.00003)
        self.lon += (self.speed / 100000.0) * random.uniform(0.00001, 0.00003)
        return {
            "latitude": round(self.lat, 6),
            "longitude": round(self.lon, 6),
            "speed_kmh": round(self.speed, 1),
            "altitude_m": 412.0,
            "heading_deg": round(self.heading, 1),
            "satellites": 11,
            "fix": True,
        }

class SimTemperatureSensor(TemperatureSensor):
    def __init__(self):
        self.temp = 32.5

    def read_temperature_c(self) -> float:
        return round(self.temp + random.uniform(-0.3, 0.3), 1)

class SimCameraDevice(CameraDevice):
    def __init__(self):
        self.ear = 0.32
        self.face_detected = True

    def read_frame_metrics(self) -> Dict[str, Any]:
        return {
            "face_detected": self.face_detected,
            "eye_aspect_ratio": round(self.ear, 3),
            "head_pitch": round(random.uniform(-3, 3), 1),
            "head_yaw": round(random.uniform(-4, 4), 1),
            "blink_rate_bpm": 16,
            "brightness": 85,
        }

class SimMicrophoneDevice(MicrophoneDevice):
    def read_audio_level(self) -> float:
        return round(random.uniform(0.05, 0.25), 2)

class SimSpeakerDevice(SpeakerDevice):
    def speak_text(self, text: str) -> bool:
        print(f"[SimSpeaker] TTS Output: '{text}'")
        return True

class SimBatteryMonitor(BatteryMonitor):
    def __init__(self):
        self.battery_pct = 82.0
        self.solar_w = 0.0
        self.consumption_kw = 4.2

    def read_battery_status(self) -> Dict[str, float]:
        self.battery_pct = max(0.0, self.battery_pct - 0.005)
        return {
            "voltage_v": round(11.8 + (self.battery_pct / 100.0) * 0.8, 2),
            "percentage": round(self.battery_pct, 1),
            "solar_power_w": round(self.solar_w, 1),
            "power_consumption_kw": round(self.consumption_kw, 2),
        }

class SimMotorDriver(MotorDriver):
    def __init__(self):
        self.speed_pct = 60.0
        self.direction = "FORWARD"

    def set_motors(self, speed_pct: float, direction: str) -> bool:
        self.speed_pct = speed_pct
        self.direction = direction
        return True

class SimSteeringServo(SteeringServo):
    def __init__(self):
        self.angle = 90.0

    def set_angle(self, angle_deg: float) -> bool:
        self.angle = max(0.0, min(180.0, angle_deg))
        return True

class SimLEDController(LEDController):
    def __init__(self):
        self.leds = {"HEADLIGHTS": False, "HAZARD": False, "BRAKE": False, "SYSTEM_OK": True}

    def set_led_state(self, led_name: str, state: bool) -> bool:
        self.leds[led_name] = state
        return True
