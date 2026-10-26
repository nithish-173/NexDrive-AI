import HardwareInterface from '../HardwareInterface.js';

export class SimulatorAdapter extends HardwareInterface {
  constructor(config = {}) {
    super(config);
    this.scenario = config.scenario || 'NORMAL';
    this.simulatedValues = {
      temperature: 25.0,
      humidity: 50.0,
      vibration: 0.01,
      voltage: 230.0,
      current: 5.0,
      ultrasonicDistanceCm: 45.2,
      accelX: 0.02,
      accelY: -0.01,
      accelZ: 9.81,
      gpsFix: true,
      gpsLat: 37.7749,
      gpsLon: -122.4194,
      servoAngleDeg: 90,
      motorRPM: 1200,
      epoTripped: false
    };
    this.failureActive = false;
    this.commLossActive = false;
    this.sensorErrorActive = false;
  }

  async connect() {
    if (this.commLossActive) {
      this.connected = false;
      throw new Error(`[SimulatorAdapter] Failed to connect to ${this.deviceId}: Communication Loss Active`);
    }
    this.connected = true;
    return true;
  }

  async disconnect() {
    this.connected = false;
    return true;
  }

  setScenario(scenarioName) {
    this.scenario = scenarioName;
    if (scenarioName === 'COMMUNICATION_LOSS') {
      this.commLossActive = true;
      this.connected = false;
    } else if (scenarioName === 'HARDWARE_FAILURE') {
      this.failureActive = true;
    } else if (scenarioName === 'SENSOR_ERROR') {
      this.sensorErrorActive = true;
    } else if (scenarioName === 'EMERGENCY') {
      this.simulatedValues.epoTripped = true;
    } else if (scenarioName === 'NORMAL') {
      this.commLossActive = false;
      this.failureActive = false;
      this.sensorErrorActive = false;
      this.simulatedValues.epoTripped = false;
      this.connected = true;
    }
  }

  async readStatus() {
    if (!this.connected || this.commLossActive) {
      throw new Error(`[SimulatorAdapter] Timeout reading status for ${this.deviceId}`);
    }

    if (this.failureActive) {
      return {
        deviceId: this.deviceId,
        status: 'CRITICAL',
        healthScore: 25,
        errorMessage: 'Internal Hardware Controller Fault Detected'
      };
    }

    return {
      deviceId: this.deviceId,
      status: this.simulatedValues.epoTripped ? 'CRITICAL' : 'ONLINE',
      healthScore: this.simulatedValues.epoTripped ? 40 : 98,
      errorMessage: this.simulatedValues.epoTripped ? 'Emergency Power Off Interlock Tripped' : null
    };
  }

  async readData() {
    if (!this.connected || this.commLossActive) {
      throw new Error(`[SimulatorAdapter] Timeout reading telemetry for ${this.deviceId}`);
    }

    // Add realistic jitter
    const jitter = (Math.random() - 0.5) * 0.4;
    this.simulatedValues.temperature = Number((25.0 + jitter).toFixed(2));
    this.simulatedValues.vibration = Number((0.02 + Math.abs(jitter * 0.05)).toFixed(3));
    this.simulatedValues.voltage = Number((230.0 + jitter * 2).toFixed(1));
    this.simulatedValues.motorRPM = Math.max(0, Math.round(1200 + jitter * 50));

    if (this.sensorErrorActive) {
      this.simulatedValues.temperature = -999.0; // Sensor fault indicator
      this.simulatedValues.humidity = 0.0;
    }

    return {
      deviceId: this.deviceId,
      dataState: 'SIMULATED',
      timestamp: new Date().toISOString(),
      telemetry: { ...this.simulatedValues }
    };
  }

  async sendCommand(command, params = {}) {
    if (!this.connected || this.commLossActive) {
      throw new Error(`[SimulatorAdapter] Cannot send command ${command} - device offline`);
    }

    if (command === 'SET_SERVO') {
      this.simulatedValues.servoAngleDeg = params.angle || 90;
    } else if (command === 'SET_MOTOR_SPEED') {
      this.simulatedValues.motorRPM = params.rpm || 0;
    } else if (command === 'RESET_EPO') {
      this.simulatedValues.epoTripped = false;
    }

    return {
      success: true,
      command,
      params,
      timestamp: new Date().toISOString()
    };
  }

  async runDiagnostic() {
    if (this.commLossActive) {
      return {
        checkType: 'SIMULATOR_COMMUNICATION',
        status: 'FAIL',
        message: 'Communication timeout simulated',
        details: { scenario: this.scenario }
      };
    }

    return {
      checkType: 'SIMULATOR_DIAGNOSTIC',
      status: this.failureActive ? 'FAIL' : 'PASS',
      message: this.failureActive ? 'Simulated hardware fault present' : 'Simulator operating within nominal range',
      details: { scenario: this.scenario, simulatedValues: this.simulatedValues }
    };
  }

  async reset() {
    this.setScenario('NORMAL');
    this.connected = true;
    return { success: true, message: 'Simulator reset to default state' };
  }
}

export default SimulatorAdapter;
