import mongoose from 'mongoose';

const SensorHistorySchema = new mongoose.Schema({
  deviceId: { type: String, required: true, index: true },
  sensorName: { type: String, required: true, index: true },
  value: { type: Number, required: true },
  unit: { type: String, default: '' },
  dataState: { type: String, required: true }, // REAL, LAST_KNOWN, SIMULATED
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: false });

SensorHistorySchema.index({ deviceId: 1, sensorName: 1, timestamp: -1 });

export default mongoose.models.SensorHistory || mongoose.model('SensorHistory', SensorHistorySchema);
