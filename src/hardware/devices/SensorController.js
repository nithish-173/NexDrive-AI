export class SensorController {
  constructor(adapter, deviceConfig = {}) {
    this.adapter = adapter;
    this.config = deviceConfig;
    this.deviceId = deviceConfig.deviceId || 'sensor-node-02';
  }

  async getTelemetry() {
    const rawData = await this.adapter.readData();
    const t = rawData.telemetry || {};
    return {
      deviceId: this.deviceId,
      dataState: rawData.dataState || 'REAL',
      timestamp: rawData.timestamp || new Date().toISOString(),
      temperatureC: t.temperature ?? 22.8,
      humidityPct: t.humidity ?? 44.5,
      vibrationG: t.vibration ?? 0.015,
      pressureHpa: t.pressure ?? 1013.25
    };
  }
}

export default SensorController;
