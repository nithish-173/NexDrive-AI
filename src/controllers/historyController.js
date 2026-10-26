import StatusHistory from '../models/StatusHistory.js';
import SensorHistory from '../models/SensorHistory.js';
import LoggingService from '../services/LoggingService.js';

export const getStatusHistory = async (req, res, next) => {
  try {
    const { deviceId, limit = 50 } = req.query;
    const filter = {};
    if (deviceId) filter.deviceId = deviceId;
    const history = await StatusHistory.find(filter).sort({ timestamp: -1 }).limit(Number(limit)).catch(() => []);
    res.json({ success: true, count: history.length, history });
  } catch (err) {
    next(err);
  }
};

export const getSensorHistory = async (req, res, next) => {
  try {
    const { deviceId, sensorName, limit = 100 } = req.query;
    const filter = {};
    if (deviceId) filter.deviceId = deviceId;
    if (sensorName) filter.sensorName = sensorName;
    const history = await SensorHistory.find(filter).sort({ timestamp: -1 }).limit(Number(limit)).catch(() => []);
    res.json({ success: true, count: history.length, history });
  } catch (err) {
    next(err);
  }
};

export const getUserAuditLogs = async (req, res, next) => {
  try {
    const logs = await LoggingService.getLogs();
    res.json({ success: true, count: logs.length, logs });
  } catch (err) {
    next(err);
  }
};
