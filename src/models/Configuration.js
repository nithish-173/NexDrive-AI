import mongoose from 'mongoose';

const ConfigurationSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, index: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  category: { type: String, default: 'GENERAL' }, // GENERAL, HARDWARE, DIAGNOSTICS, ALERTS, SIMULATION
  description: { type: String },
  lastUpdatedBy: { type: String }
}, { timestamps: true });

export default mongoose.models.Configuration || mongoose.model('Configuration', ConfigurationSchema);
