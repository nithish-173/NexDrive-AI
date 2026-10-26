export class MotorController {
  constructor(adapter, deviceConfig = {}) {
    this.adapter = adapter;
    this.config = deviceConfig;
    this.deviceId = deviceConfig.deviceId || 'motor-ctrl-01';
  }

  async getTelemetry() {
    const rawData = await this.adapter.readData();
    const t = rawData.telemetry || {};
    return {
      deviceId: this.deviceId,
      dataState: rawData.dataState || 'REAL',
      timestamp: rawData.timestamp || new Date().toISOString(),
      motorRPM: t.motorRPM ?? 1200,
      currentAmps: t.current ?? 4.5,
      busVoltage: t.voltage ?? 230.0,
      temperatureC: t.temperature ?? 38.5
    };
  }

  async setSpeed(rpm) {
    return await this.adapter.sendCommand('SET_SPEED', { rpm });
  }

  async emergencyStop() {
    return await this.adapter.sendCommand('EMERGENCY_STOP', { testMode: true });
  }
}

export default MotorController;
