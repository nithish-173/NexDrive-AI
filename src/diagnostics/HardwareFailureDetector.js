export class HardwareFailureDetector {
  static detectFailures(deviceStatus) {
    if (!deviceStatus) return null;

    const failures = [];

    if (deviceStatus.status === 'OFFLINE' || deviceStatus.dataState === 'UNAVAILABLE') {
      failures.push({
        type: 'COMMUNICATION_LOSS',
        severity: 'CRITICAL',
        message: `Hardware device ${deviceStatus.deviceId} failed to respond to polling heartbeat.`
      });
    }

    if (deviceStatus.telemetry?.epoTripped) {
      failures.push({
        type: 'EMERGENCY_STOP',
        severity: 'CRITICAL',
        message: `Hardware Safety Interlock Tripped on ${deviceStatus.deviceId}.`
      });
    }

    if (deviceStatus.healthScore < 50) {
      failures.push({
        type: 'HARDWARE_FAULT',
        severity: 'WARNING',
        message: `Health score degraded (${deviceStatus.healthScore}/100) on ${deviceStatus.deviceId}.`
      });
    }

    return failures;
  }
}

export default HardwareFailureDetector;
