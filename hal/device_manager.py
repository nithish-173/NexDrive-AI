from datetime import datetime, timezone
from typing import Dict, Any, List
from hal.interfaces import (
    DistanceSensor, IMUSensor, GPSSensor, TemperatureSensor,
    CameraDevice, MicrophoneDevice, SpeakerDevice, BatteryMonitor,
    MotorDriver, SteeringServo, LEDController
)
from hal.simulator_drivers import (
    SimDistanceSensor, SimIMUSensor, SimGPSSensor, SimTemperatureSensor,
    SimCameraDevice, SimMicrophoneDevice, SimSpeakerDevice, SimBatteryMonitor,
    SimMotorDriver, SimSteeringServo, SimLEDController
)
from hal.hardware_drivers import (
    PhysicalDistanceSensor, PhysicalIMUSensor, PhysicalGPSSensor, PhysicalTemperatureSensor,
    PhysicalCameraDevice, PhysicalMicrophoneDevice, PhysicalSpeakerDevice, PhysicalBatteryMonitor,
    PhysicalMotorDriver, PhysicalSteeringServo, PhysicalLEDController
)

class DeviceManager:
    def __init__(self, mode: str = "SIMULATION"):
        self.mode = mode  # "SIMULATION" or "HARDWARE"
        self._init_drivers()

    def set_mode(self, mode: str):
        if mode in ("SIMULATION", "HARDWARE"):
            self.mode = mode
            self._init_drivers()

    def _init_drivers(self):
        if self.mode == "SIMULATION":
            self.front_dist = SimDistanceSensor(default_dist=45.0)
            self.rear_dist = SimDistanceSensor(default_dist=120.0)
            self.imu = SimIMUSensor()
            self.gps = SimGPSSensor()
            self.temp = SimTemperatureSensor()
            self.camera = SimCameraDevice()
            self.mic = SimMicrophoneDevice()
            self.speaker = SimSpeakerDevice()
            self.battery = SimBatteryMonitor()
            self.motors = SimMotorDriver()
            self.steering = SimSteeringServo()
            self.camera_servo = SimSteeringServo()
            self.leds = SimLEDController()
        else:
            self.front_dist = PhysicalDistanceSensor(pin_trigger=20, pin_echo=21, name="Front HC-SR04")
            self.rear_dist = PhysicalDistanceSensor(pin_trigger=16, pin_echo=12, name="Rear HC-SR04")
            self.imu = PhysicalIMUSensor(i2c_address=0x68)
            self.gps = PhysicalGPSSensor(uart_port="/dev/ttyS0")
            self.temp = PhysicalTemperatureSensor(onewire_id="28-000001")
            self.camera = PhysicalCameraDevice(device_id=0)
            self.mic = PhysicalMicrophoneDevice(card_id=0)
            self.speaker = PhysicalSpeakerDevice(audio_device="default")
            self.battery = PhysicalBatteryMonitor(adc_pin=34)
            self.motors = PhysicalMotorDriver(pin_ena=18, pin_in1=23, pin_in2=24)
            self.steering = PhysicalSteeringServo(pin_pwm=12)
            self.camera_servo = PhysicalSteeringServo(pin_pwm=13)
            self.leds = PhysicalLEDController()

    def get_device_status_list(self) -> List[Dict[str, Any]]:
        now = datetime.now(timezone.utc).isoformat()
        is_hw = (self.mode == "HARDWARE")

        return [
            {
                "id": "DEV-01",
                "name": "Raspberry Pi 4 Model B (4GB)",
                "category": "Microcontroller",
                "interface": "Main SOC (Linux)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"CPU 14% · 42.1°C · RAM 1.2GB",
                "health": 98 if is_hw else 100,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-02",
                "name": "ESP32 NodeMCU Wi-Fi/BT",
                "category": "Microcontroller",
                "interface": "UART / SPI Bus",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": "Tx: 115200 baud · Rx: OK",
                "health": 95 if is_hw else 100,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-03",
                "name": "HC-SR04 Distance Sensor (Front)",
                "category": "Sensor",
                "interface": "GPIO Trigger/Echo (Pins 20/21)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"{self.front_dist.read_distance_cm()} cm",
                "health": 99,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-04",
                "name": "HC-SR04 Distance Sensor (Rear)",
                "category": "Sensor",
                "interface": "GPIO Trigger/Echo (Pins 16/12)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"{self.rear_dist.read_distance_cm()} cm",
                "health": 97,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-05",
                "name": "MPU6050 6-DOF IMU",
                "category": "Sensor",
                "interface": "I2C Bus (0x68)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"Accel Z: {self.imu.read_motion()['accel_z']} m/s²",
                "health": 100,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-06",
                "name": "NEO-6M GPS Module",
                "category": "Sensor",
                "interface": "UART (/dev/ttyS0)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"Lat: {self.gps.read_position()['latitude']}, Lon: {self.gps.read_position()['longitude']}",
                "health": 94,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-07",
                "name": "DS18B20 Temperature Sensor",
                "category": "Sensor",
                "interface": "1-Wire Bus (GPIO 4)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"{self.temp.read_temperature_c()} °C",
                "health": 99,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-08",
                "name": "HD Wide-Angle Camera",
                "category": "Vision / AI Input",
                "interface": "CSI / USB (/dev/video0)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"EAR: {self.camera.read_frame_metrics()['eye_aspect_ratio']} · 30 FPS",
                "health": 96,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-09",
                "name": "Microphone Array",
                "category": "Audio Input",
                "interface": "USB Audio (ALSA)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"Audio Level: {self.mic.read_audio_level()}",
                "health": 100,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-10",
                "name": "Class-D Speaker / Transducer",
                "category": "Audio Output",
                "interface": "3.5mm AUX / PWM Audio",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": "Audio Buffer Ready",
                "health": 100,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-11",
                "name": "L298N Dual H-Bridge Motor Driver",
                "category": "Actuator Controller",
                "interface": "GPIO PWM ENA/IN1/IN2",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"PWM Speed: 60%",
                "health": 98,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-12",
                "name": "High-Torque DC Motors (x2)",
                "category": "Actuator",
                "interface": "L298N Channel A & B",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": "Forward Drive",
                "health": 99,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-13",
                "name": "SG90 Servo (Steering)",
                "category": "Actuator",
                "interface": "PWM (Pin 12)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"Angle: 90°",
                "health": 98,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-14",
                "name": "SG90 Servo (Camera Gimbal)",
                "category": "Actuator",
                "interface": "PWM (Pin 13)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": "Angle: 90°",
                "health": 98,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-15",
                "name": "LED Status Array (Headlights/Hazard/Brake)",
                "category": "Visual Indicator",
                "interface": "GPIO (Pins 5/6/13/19)",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": "Headlights: OFF · Hazard: OFF",
                "health": 100,
                "error_state": "NONE",
                "timestamp": now,
            },
            {
                "id": "DEV-16",
                "name": "TP4056 + 18650 Battery & Solar Array",
                "category": "Power System",
                "interface": "ADC / I2C Power Monitor",
                "status": "ONLINE" if is_hw else "SIMULATED",
                "last_data": f"{self.battery.read_battery_status()['percentage']}% · {self.battery.read_battery_status()['voltage_v']}V",
                "health": 97,
                "error_state": "NONE",
                "timestamp": now,
            },
        ]
