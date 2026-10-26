import HardwareService from '../services/HardwareService.js';
import hardwareManager from '../hardware/HardwareManager.js';

export const getDevices = async (req, res, next) => {
  try {
    const statuses = await HardwareService.getDeviceStatuses();
    res.json({ success: true, count: statuses.length, devices: statuses });
  } catch (err) {
    next(err);
  }
};

export const getDeviceById = async (req, res, next) => {
  try {
    const statuses = await HardwareService.getDeviceStatuses();
    const dev = statuses.find(d => d.deviceId === req.params.id);
    if (!dev) {
      return res.status(404).json({ success: false, error: { code: 'DEVICE_UNAVAILABLE', message: 'Device not found' } });
    }
    res.json({ success: true, device: dev });
  } catch (err) {
    next(err);
  }
};

export const connectDevice = async (req, res, next) => {
  try {
    const adapter = hardwareManager.getAdapter(req.params.id);
    if (!adapter) return res.status(404).json({ success: false, message: 'Device not found' });
    await adapter.connect();
    await hardwareManager.pollDevice(req.params.id);
    res.json({ success: true, message: `Device ${req.params.id} connected successfully` });
  } catch (err) {
    next(err);
  }
};

export const disconnectDevice = async (req, res, next) => {
  try {
    const adapter = hardwareManager.getAdapter(req.params.id);
    if (!adapter) return res.status(404).json({ success: false, message: 'Device not found' });
    await adapter.disconnect();
    await hardwareManager.pollDevice(req.params.id);
    res.json({ success: true, message: `Device ${req.params.id} disconnected` });
  } catch (err) {
    next(err);
  }
};

export const resetDevice = async (req, res, next) => {
  try {
    const result = await HardwareService.resetDevice(req.params.id, req.user);
    res.json({ success: true, result });
  } catch (err) {
    next(err);
  }
};

export const sendCommand = async (req, res, next) => {
  try {
    const { command, params } = req.body;
    const result = await HardwareService.sendDeviceCommand(req.params.id, command, params, req.user);
    res.json({ success: true, result });
  } catch (err) {
    next(err);
  }
};
