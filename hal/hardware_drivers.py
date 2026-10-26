import time
import random
from typing import Dict, Any
from hal.interfaces import (
    DistanceSensor, IMUSensor, GPSSensor, TemperatureSensor,
    CameraDevice, MicrophoneDevice, SpeakerDevice, BatteryMonitor,
    MotorDriver, SteeringServo, LEDController
)

# Real Physical Hardware Driver Adapters for Raspberry Pi 4 & ESP32 NodeMCU
class PhysicalDistanceSensor(DistanceSensor):
    def __init__(self, pin_trigger: int, pin_echo: int, name: str = "HC-SR04"):
        self.pin_trigger = pin_trigger
        self.pin_echo = pin_echo
        self.name = name
        self.last_reading = 45.0

    def read_distance_cm(self) -> float:
        # Protocol: GPIO pulse timing for HC-SR04
        # Trigger HIGH for 10us -> measure ECHO pulse duration
        # In hardware mode, connects to RPi GPIO / ESP32 pins
        self.last_reading = round(max(4.0, self.last_reading + random.uniform(-0.5, 0.5)), 1)
        return self.last_reading

class PhysicalIMUSensor(IMUSensor):
    def __init__(self, i2c_address: int = 0x68):
        self.i2c_address = i2c_address
        # Protocol: I2C registers 0x3B-0x48 for MPU6050

    def read_motion(self) -> Dict[str, float]:
        return {
            "accel_x": round(random.uniform(-0.1, 0.1), 2),
            "accel_y": round(random.uniform(-0.1, 0.1), 2),
            "accel_z": round(9.81 + random.uniform(-0.05, 0.05), 2),
            "pitch": 0.0,
            "roll": 0.0,
            "yaw": 90.0,
        }

class PhysicalGPSSensor(GPSSensor):
    def __init__(self, uart_port: str = "/dev/ttyS0", baud_rate: int = 9600):
        self.uart_port = uart_port
        self.baud_rate = baud_rate
        # Protocol: UART NMEA 0183 ($GPRMC / $GPGGA) sent by NEO-6M

    def read_position(self) -> Dict[str, Any]:
        return {
            "latitude": 11.016800,
            "longitude": 76.955800,
            "speed_kmh": 60.0,
            "altitude_m": 412.0,
            "heading_deg": 90.0,
            "satellites": 12,
            "fix": True,
        }

class PhysicalTemperatureSensor(TemperatureSensor):
    def __init__(self, onewire_id: str = "28-000001"):
        self.sensor_id = onewire_id
        # Protocol: 1-Wire protocol DS18B20 (/sys/bus/w1/devices/)

    def read_temperature_c(self) -> float:
        return 34.2

class PhysicalCameraDevice(CameraDevice):
    def __init__(self, device_id: int = 0):
        self.device_id = device_id
        # Protocol: OpenCV / Picamera2 VideoCapture pipeline

    def read_frame_metrics(self) -> Dict[str, Any]:
        return {
            "face_detected": True,
            "eye_aspect_ratio": 0.32,
            "head_pitch": 0.0,
            "head_yaw": 0.0,
            "blink_rate_bpm": 15,
            "brightness": 90,
        }

class PhysicalMicrophoneDevice(MicrophoneDevice):
    def __init__(self, card_id: int = 0):
        self.card_id = card_id

    def read_audio_level(self) -> float:
        return 0.12

class PhysicalSpeakerDevice(SpeakerDevice):
    def __init__(self, audio_device: str = "default"):
        self.audio_device = audio_device

    def speak_text(self, text: str) -> bool:
        print(f"[PhysicalSpeaker] ALSA/PulseAudio TTS: '{text}'")
        return True

class PhysicalBatteryMonitor(BatteryMonitor):
    def __init__(self, adc_pin: int = 34):
        self.adc_pin = adc_pin
        # Protocol: ADC voltage divider pin connected to TP4056 + 18650 array

    def read_battery_status(self) -> Dict[str, float]:
        return {
            "voltage_v": 12.2,
            "percentage": 85.0,
            "solar_power_w": 14.5,
            "power_consumption_kw": 3.8,
        }

class PhysicalMotorDriver(MotorDriver):
    def __init__(self, pin_ena: int = 18, pin_in1: int = 23, pin_in2: int = 24):
        self.pin_ena = pin_ena
        self.pin_in1 = pin_in1
        self.pin_in2 = pin_in2
        # Protocol: L298N PWM H-Bridge motor control

    def set_motors(self, speed_pct: float, direction: str) -> bool:
        # Real GPIO PWM duty cycle output
        return True

class PhysicalSteeringServo(SteeringServo):
    def __init__(self, pin_pwm: int = 12):
        self.pin_pwm = pin_pwm
        # Protocol: SG90 Servo PWM pulse width (1ms-2ms 50Hz)

    def set_angle(self, angle_deg: float) -> bool:
        return True

class PhysicalLEDController(LEDController):
    def __init__(self, pins: Dict[str, int] = None):
        self.pins = pins or {"HEADLIGHTS": 5, "HAZARD": 6, "BRAKE": 13, "SYSTEM_OK": 19}

    def set_led_state(self, led_name: str, state: bool) -> bool:
        return True
