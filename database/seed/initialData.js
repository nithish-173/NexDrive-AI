import mongoose from 'mongoose';
import config from '../../backend/src/config/environment.js';
import { DEFAULT_DEVICES, HARDWARE_TYPES, TRANSPORTS, DATA_STATES, DEVICE_STATUSES } from '../../backend/src/config/hardwareConfig.js';
import Device from '../../backend/src/models/Device.js';
import DeviceStatus from '../../backend/src/models/DeviceStatus.js';
import Configuration from '../../backend/src/models/Configuration.js';
import User from '../../backend/src/models/User.js';

export const seedInitialData = async () => {
  try {
    console.log('[Seed] Seeding initial industrial system configuration & devices...');

    // Seed devices
    for (const dev of DEFAULT_DEVICES) {
      await Device.findOneAndUpdate(
        { deviceId: dev.deviceId },
        dev,
        { upsert: true, new: true }
      );

      await DeviceStatus.findOneAndUpdate(
        { deviceId: dev.deviceId },
        {
          deviceId: dev.deviceId,
          status: DEVICE_STATUSES.SIMULATED,
          dataState: DATA_STATES.SIMULATED,
          isConnected: true,
          lastCommunicationTime: new Date(),
          healthScore: 100,
          retryCount: 0,
          telemetry: {
            temperature: 24.5,
            humidity: 45.0,
            vibration: 0.02,
            voltage: 230.1,
            current: 4.2
          }
        },
        { upsert: true, new: true }
      );
    }

    // Seed Configurations
    const configs = [
      { key: 'SYSTEM_POLL_INTERVAL_MS', value: 2000, category: 'HARDWARE', description: 'Hardware polling interval in ms' },
      { key: 'MAX_RETRY_ATTEMPTS', value: 3, category: 'HARDWARE', description: 'Max retry attempts before marking offline' },
      { key: 'TEMPERATURE_HIGH_WARNING', value: 75.0, category: 'ALERTS', description: 'High temperature warning threshold (°C)' },
      { key: 'TEMPERATURE_HIGH_CRITICAL', value: 90.0, category: 'ALERTS', description: 'High temperature critical threshold (°C)' },
      { key: 'SIMULATION_DEFAULT_SCENARIO', value: 'NORMAL', category: 'SIMULATION', description: 'Default hardware simulation scenario' }
    ];

    for (const cfg of configs) {
      await Configuration.findOneAndUpdate(
        { key: cfg.key },
        cfg,
        { upsert: true, new: true }
      );
    }

    // Seed Default Users for test roles
    const seedUsers = [
      { userId: 'usr-admin', username: 'admin', name: 'System Administrator', email: 'admin@nexdrive.industrial', passwordHash: 'admin123', role: 'ADMIN' },
      { userId: 'usr-operator', username: 'operator', name: 'Plant Operator', email: 'operator@nexdrive.industrial', passwordHash: 'operator123', role: 'OPERATOR' },
      { userId: 'usr-maintenance', username: 'tech', name: 'Maintenance Engineer', email: 'tech@nexdrive.industrial', passwordHash: 'tech123', role: 'MAINTENANCE' },
      { userId: 'usr-viewer', username: 'viewer', name: 'Guest Viewer', email: 'viewer@nexdrive.industrial', passwordHash: 'viewer123', role: 'VIEWER' }
    ];

    for (const u of seedUsers) {
      await User.findOneAndUpdate(
        { userId: u.userId },
        u,
        { upsert: true, new: true }
      );
    }

    console.log('[Seed] Database successfully seeded with 4 devices, configurations, and RBAC users.');
  } catch (err) {
    console.warn(`[Seed] Error during seeding: ${err.message}`);
  }
};

if (process.argv[1] && process.argv[1].includes('initialData.js')) {
  mongoose.connect(config.mongoUri)
    .then(async () => {
      await seedInitialData();
      process.exit(0);
    })
    .catch((err) => {
      console.error(`[Seed] Direct run failed: ${err.message}`);
      process.exit(1);
    });
}
