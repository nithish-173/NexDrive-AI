from abc import ABC, abstractmethod
from typing import Dict, Any, List, Optional

class DistanceSensor(ABC):
    @abstractmethod
    def read_distance_cm(self) -> float:
        """Returns distance reading in centimeters."""
        pass

class IMUSensor(ABC):
    @abstractmethod
    def read_motion(self) -> Dict[str, float]:
        """Returns accelerometer (x,y,z in m/s^2) and gyro (pitch, roll, yaw in deg/s)."""
        pass

class GPSSensor(ABC):
    @abstractmethod
    def read_position(self) -> Dict[str, Any]:
        """Returns latitude, longitude, speed_kmh, altitude_m, heading_deg, satellites."""
        pass

class TemperatureSensor(ABC):
    @abstractmethod
    def read_temperature_c(self) -> float:
        """Returns temperature reading in Celsius."""
        pass

class CameraDevice(ABC):
    @abstractmethod
    def read_frame_metrics(self) -> Dict[str, Any]:
        """Returns frame brightness, Eye Aspect Ratio (EAR), head pose, face detected."""
        pass

class MicrophoneDevice(ABC):
    @abstractmethod
    def read_audio_level(self) -> float:
        """Returns peak audio amplitude (0.0 to 1.0)."""
        pass

class SpeakerDevice(ABC):
    @abstractmethod
    def speak_text(self, text: str) -> bool:
        """Triggers text-to-speech audio alert."""
        pass

class BatteryMonitor(ABC):
    @abstractmethod
    def read_battery_status(self) -> Dict[str, float]:
        """Returns voltage_v, percentage, solar_power_w, power_consumption_kw."""
        pass

class MotorDriver(ABC):
    @abstractmethod
    def set_motors(self, speed_pct: float, direction: str) -> bool:
        """Sets L298N DC motor speed (-100.0 to 100.0) and direction ('FORWARD', 'REVERSE', 'BRAKE')."""
        pass

class SteeringServo(ABC):
    @abstractmethod
    def set_angle(self, angle_deg: float) -> bool:
        """Sets SG90 servo angle (0 to 180 degrees, 90 is straight)."""
        pass

class LEDController(ABC):
    @abstractmethod
    def set_led_state(self, led_name: str, state: bool) -> bool:
        """Sets status of LEDs ('HEADLIGHTS', 'HAZARD', 'BRAKE', 'SYSTEM_OK')."""
        pass
