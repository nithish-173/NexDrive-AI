import AlertService from '../services/AlertService.js';

export const getAlerts = async (req, res, next) => {
  try {
    const { severity, deviceId, isResolved } = req.query;
    const filters = {};
    if (severity) filters.severity = severity;
    if (deviceId) filters.deviceId = deviceId;
    if (isResolved !== undefined) filters.isResolved = isResolved === 'true';

    const alerts = await AlertService.getAlerts(filters);
    res.json({ success: true, count: alerts.length, alerts });
  } catch (err) {
    next(err);
  }
};

export const acknowledgeAlert = async (req, res, next) => {
  try {
    const alert = await AlertService.acknowledgeAlert(req.params.id, req.user?.username || 'Operator');
    res.json({ success: true, alert });
  } catch (err) {
    next(err);
  }
};

export const resolveAlert = async (req, res, next) => {
  try {
    const alert = await AlertService.resolveAlert(req.params.id, req.user?.username || 'Operator');
    res.json({ success: true, alert });
  } catch (err) {
    next(err);
  }
};
