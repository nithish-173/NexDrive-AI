import Configuration from '../models/Configuration.js';
import config from '../config/environment.js';

let inMemoryConfig = {
  SYSTEM_POLL_INTERVAL_MS: config.pollInterval,
  DEFAULT_SERIAL_PORT: config.defaultSerialPort,
  DEFAULT_BAUD_RATE: config.defaultBaudRate,
  TEMPERATURE_HIGH_CRITICAL: 90.0,
  SIMULATION_DEFAULT_SCENARIO: 'NORMAL'
};

export const getConfiguration = async (req, res, next) => {
  try {
    const dbConfigs = await Configuration.find().catch(() => null);
    res.json({ success: true, configuration: dbConfigs && dbConfigs.length > 0 ? dbConfigs : inMemoryConfig });
  } catch (err) {
    next(err);
  }
};

export const updateConfiguration = async (req, res, next) => {
  try {
    const updates = req.body;
    inMemoryConfig = { ...inMemoryConfig, ...updates };

    for (const [key, value] of Object.entries(updates)) {
      await Configuration.findOneAndUpdate(
        { key },
        { key, value, lastUpdatedBy: req.user?.username || 'Admin' },
        { upsert: true }
      ).catch(() => {});
    }

    res.json({ success: true, configuration: inMemoryConfig });
  } catch (err) {
    next(err);
  }
};
