import mongoose from 'mongoose';

const StatusHistorySchema = new mongoose.Schema({
  deviceId: { type: String, required: true, index: true },
  status: { type: String, required: true, index: true },
  dataState: { type: String, required: true },
  message: { type: String },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: false });

StatusHistorySchema.index({ deviceId: 1, timestamp: -1 });

export default mongoose.models.StatusHistory || mongoose.model('StatusHistory', StatusHistorySchema);
