import HealthChecker from './HealthChecker.js';
import ConnectionChecker from './ConnectionChecker.js';
import SensorChecker from './SensorChecker.js';
import HardwareFailureDetector from './HardwareFailureDetector.js';
import hardwareManager from '../hardware/HardwareManager.js';

export class DiagnosticEngine {
  async runFullDiagnostics(deviceId = null) {
    const statuses = await hardwareManager.getAllDeviceStatuses();
    const targetStatuses = deviceId ? statuses.filter(s => s.deviceId === deviceId) : statuses;

    const report = {
      timestamp: new Date().toISOString(),
      totalDevices: targetStatuses.length,
      overallStatus: 'PASS',
      results: []
    };

    let hasCritical = false;
    let hasWarning = false;

    for (const dev of targetStatuses) {
      const connResult = ConnectionChecker.checkConnection(dev);
      const healthResult = HealthChecker.evaluateDeviceHealth(dev);
      const sensorResults = SensorChecker.checkSensors(dev.telemetry);
      const failures = HardwareFailureDetector.detectFailures(dev);

      const deviceDiagnostics = {
        deviceId: dev.deviceId,
        deviceName: dev.name,
        healthScore: healthResult.score,
        dataState: dev.dataState,
        checks: [
          connResult,
          { checkType: 'SYSTEM_HEALTH', status: healthResult.status, message: healthResult.message, severity: healthResult.status === 'PASS' ? 'INFO' : 'WARNING' },
          ...sensorResults
        ],
        failures
      };

      if (deviceDiagnostics.checks.some(c => c.status === 'FAIL') || failures.some(f => f.severity === 'CRITICAL')) {
        hasCritical = true;
      } else if (deviceDiagnostics.checks.some(c => c.status === 'WARNING')) {
        hasWarning = true;
      }

      report.results.push(deviceDiagnostics);
    }

    report.overallStatus = hasCritical ? 'FAIL' : hasWarning ? 'WARNING' : 'PASS';
    return report;
  }
}

export const diagnosticEngine = new DiagnosticEngine();
export default diagnosticEngine;
