export class SensorChecker {
  static checkSensors(telemetry = {}) {
    const results = [];

    // Temperature threshold check
    if (typeof telemetry.temperature === 'number') {
      if (telemetry.temperature > 85.0 || telemetry.temperature < -40.0) {
        results.push({
          checkType: 'SENSOR_TEMPERATURE_RANGE',
          status: 'FAIL',
          severity: 'CRITICAL',
          message: `Temperature reading out of safety boundary: ${telemetry.temperature}°C`,
          details: { value: telemetry.temperature, maxThreshold: 85.0, minThreshold: -40.0 }
        });
      } else if (telemetry.temperature > 70.0) {
        results.push({
          checkType: 'SENSOR_TEMPERATURE_RANGE',
          status: 'WARNING',
          severity: 'WARNING',
          message: `Elevated operating temperature: ${telemetry.temperature}°C`,
          details: { value: telemetry.temperature, warnThreshold: 70.0 }
        });
      } else {
        results.push({
          checkType: 'SENSOR_TEMPERATURE_RANGE',
          status: 'PASS',
          severity: 'INFO',
          message: `Nominal thermal telemetry: ${telemetry.temperature}°C`
        });
      }
    }

    // Vibration threshold check
    if (typeof telemetry.vibration === 'number') {
      if (telemetry.vibration > 0.5) {
        results.push({
          checkType: 'SENSOR_VIBRATION_LIMIT',
          status: 'FAIL',
          severity: 'CRITICAL',
          message: `Excessive structural vibration detected: ${telemetry.vibration}g`,
          details: { value: telemetry.vibration, maxThreshold: 0.5 }
        });
      } else {
        results.push({
          checkType: 'SENSOR_VIBRATION_LIMIT',
          status: 'PASS',
          severity: 'INFO',
          message: `Vibration within normal limits: ${telemetry.vibration}g`
        });
      }
    }

    return results;
  }
}

export default SensorChecker;
