export const HARDWARE_TYPES = {
  ESP32: 'ESP32',
  EPO: 'EPO',
  SENSOR_NODE: 'SENSOR_NODE',
  MOTOR_CONTROLLER: 'MOTOR_CONTROLLER'
};

export const TRANSPORTS = {
  SERIAL: 'serial',
  USB: 'usb',
  TCP: 'tcp',
  MODBUS: 'modbus',
  SIMULATOR: 'simulator'
};

export const DATA_STATES = {
  REAL: 'REAL',
  LAST_KNOWN: 'LAST_KNOWN',
  SIMULATED: 'SIMULATED',
  UNAVAILABLE: 'UNAVAILABLE',
  ERROR: 'ERROR',
  TIMEOUT: 'TIMEOUT'
};

export const DEVICE_STATUSES = {
  ONLINE: 'ONLINE',
  OFFLINE: 'OFFLINE',
  WARNING: 'WARNING',
  CRITICAL: 'CRITICAL',
  DEGRADED: 'DEGRADED',
  SIMULATED: 'SIMULATED'
};

export const DEFAULT_DEVICES = [
  {
    deviceId: 'esp32-main-01',
    name: 'Main Assembly ESP32 Controller',
    type: HARDWARE_TYPES.ESP32,
    transport: TRANSPORTS.SIMULATOR,
    port: 'COM7',
    baudRate: 115200,
    ipAddress: '192.168.1.100',
    tcpPort: 502,
    pollingInterval: 2000,
    location: 'Assembly Bay 1',
    description: 'Primary telemetry node managing ultrasonic, IMU, GPS, and temp sensors.',
    config: {
      sensors: ['HC-SR04', 'MPU6050', 'NEO-6M', 'DS18B20'],
      actuators: ['Servo', 'Motor Driver']
    }
  },
  {
    deviceId: 'epo-relay-01',
    name: 'Emergency Power Off Safety Relay',
    type: HARDWARE_TYPES.EPO,
    transport: TRANSPORTS.SIMULATOR,
    port: 'COM3',
    baudRate: 9600,
    pollingInterval: 1000,
    location: 'Main Power Distribution Panel',
    description: 'Hardwired Safety Interlock monitoring physical trip circuit status.',
    config: {
      safetyLoopId: 'LOOP-ALPHA-01',
      tripDelayMs: 50
    }
  },
  {
    deviceId: 'sensor-node-02',
    name: 'Environmental Monitoring Node',
    type: HARDWARE_TYPES.SENSOR_NODE,
    transport: TRANSPORTS.SIMULATOR,
    port: 'COM5',
    baudRate: 115200,
    pollingInterval: 3000,
    location: 'Cleanroom Section B',
    description: 'Vibration, temperature, and pressure sensor module.',
    config: {
      sensors: ['DS18B20', 'Pressure-BMP280']
    }
  },
  {
    deviceId: 'motor-ctrl-01',
    name: 'Conveyor Drive Motor Controller',
    type: HARDWARE_TYPES.MOTOR_CONTROLLER,
    transport: TRANSPORTS.SIMULATOR,
    port: 'COM8',
    baudRate: 115200,
    pollingInterval: 1500,
    location: 'Logistics Line 3',
    description: 'High-torque brushless motor controller with current sensing.',
    config: {
      maxRPM: 3600,
      currentLimitAmps: 15.0
    }
  }
];
