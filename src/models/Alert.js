import mongoose from 'mongoose';

const AlertSchema = new mongoose.Schema({
  alertId: { type: String, required: true, unique: true, index: true },
  deviceId: { type: String, required: true, index: true },
  alertType: { type: String, required: true, index: true }, // COMMUNICATION_FAILURE, SENSOR_ABNORMAL, TIMEOUT, EMERGENCY_STOP, HARDWARE_FAULT
  severity: { type: String, required: true, index: true }, // INFO, WARNING, CRITICAL
  message: { type: String, required: true },
  source: { type: String, default: 'DIAGNOSTIC_ENGINE' },
  isAcknowledged: { type: Boolean, default: false },
  acknowledgedBy: { type: String, default: null },
  acknowledgedTime: { type: Date, default: null },
  isResolved: { type: Boolean, default: false },
  resolvedBy: { type: String, default: null },
  resolvedTime: { type: Date, default: null },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  createdTime: { type: Date, default: Date.now, index: true }
}, { timestamps: true });

export default mongoose.models.Alert || mongoose.model('Alert', AlertSchema);
