import assert from 'assert';
import { before, after, describe, it } from 'node:test';
import hardwareManager from '../src/hardware/HardwareManager.js';
import HardwareService from '../src/services/HardwareService.js';
import DiagnosticService from '../src/services/DiagnosticService.js';
import AlertService from '../src/services/AlertService.js';
import simulatorEngine from '../../simulator/simulator.js';

describe('Industrial Hardware System Integrity Tests', () => {
  before(async () => {
    await hardwareManager.initialize();
  });

  after(() => {
    hardwareManager.stopAllPolling();
    setTimeout(() => process.exit(0), 100);
  });

  it('should list all registered hardware devices', async () => {
    const devices = await HardwareService.getDeviceStatuses();
    assert(Array.isArray(devices));
    assert(devices.length >= 4, 'Should register at least 4 industrial controllers');
  });

  it('should run full diagnostic evaluation', async () => {
    const report = await DiagnosticService.runDiagnostics();
    assert(report);
    assert(['PASS', 'WARNING', 'FAIL'].includes(report.overallStatus));
    assert(report.results.length >= 4);
  });

  it('should trigger fault injection scenario correctly', async () => {
    simulatorEngine.loadScenario('COMMUNICATION_LOSS');
    assert.strictEqual(simulatorEngine.activeScenario, 'COMMUNICATION_LOSS');

    // Reset back to NORMAL
    simulatorEngine.loadScenario('NORMAL');
    assert.strictEqual(simulatorEngine.activeScenario, 'NORMAL');
  });

  it('should manage alerts list query', async () => {
    const alerts = await AlertService.getAlerts();
    assert(Array.isArray(alerts));
  });
});
