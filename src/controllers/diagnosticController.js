import DiagnosticService from '../services/DiagnosticService.js';

export const runDiagnostics = async (req, res, next) => {
  try {
    const deviceId = req.params.id || req.body?.deviceId || null;
    const report = await DiagnosticService.runDiagnostics(deviceId, req.user);
    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
};

export const getDiagnosticsHistory = async (req, res, next) => {
  try {
    const report = await DiagnosticService.runDiagnostics(null, null);
    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
};
