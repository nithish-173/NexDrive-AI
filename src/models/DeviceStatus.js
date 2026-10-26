import mongoose from 'mongoose';

const DeviceStatusSchema = new mongoose.Schema({
  deviceId: { type: String, required: true, unique: true, index: true },
  status: { type: String, required: true, index: true }, // ONLINE, OFFLINE, WARNING, CRITICAL, SIMULATED
  dataState: { type: String, required: true }, // REAL, LAST_KNOWN, SIMULATED, UNAVAILABLE, ERROR, TIMEOUT
  isConnected: { type: Boolean, default: false },
  lastCommunicationTime: { type: Date, default: Date.now },
  lastKnownState: { type: mongoose.Schema.Types.Mixed, default: {} },
  telemetry: { type: mongoose.Schema.Types.Mixed, default: {} },
  healthScore: { type: Number, default: 100 },
  retryCount: { type: Number, default: 0 },
  errorMessage: { type: String, default: null }
}, { timestamps: true });

export default mongoose.models.DeviceStatus || mongoose.model('DeviceStatus', DeviceStatusSchema);
