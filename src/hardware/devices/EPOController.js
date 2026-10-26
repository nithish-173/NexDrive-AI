export class EPOController {
  constructor(adapter, deviceConfig = {}) {
    this.adapter = adapter;
    this.config = deviceConfig;
    this.deviceId = deviceConfig.deviceId || 'epo-relay-01';
  }

  async getStatus() {
    const rawData = await this.adapter.readData();
    const t = rawData.telemetry || {};

    return {
      deviceId: this.deviceId,
      dataState: rawData.dataState || 'REAL',
      timestamp: rawData.timestamp || new Date().toISOString(),
      isTripped: Boolean(t.epoTripped),
      safetyNotice: 'SAFETY WARNING: Web UI control path is for TEST/SIMULATION purposes only. Hardwired physical EPO interlock cannot be overridden via software.',
      circuitVoltage: t.voltage ?? 230.0,
      safetyLoopId: this.config.config?.safetyLoopId || 'LOOP-01'
    };
  }

  async testTripSequence() {
    console.warn(`[EPOController] TEST TRIP SEQUENCE INITIATED on ${this.deviceId} (Test Path Only)`);
    return await this.adapter.sendCommand('TEST_TRIP', { testMode: true });
  }

  async resetSafetyRelay() {
    return await this.adapter.sendCommand('RESET_EPO', { testMode: true });
  }
}

export default EPOController;
