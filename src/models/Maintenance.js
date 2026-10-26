import mongoose from 'mongoose';

const MaintenanceSchema = new mongoose.Schema({
  recordId: { type: String, required: true, unique: true, index: true },
  deviceId: { type: String, required: true, index: true },
  title: { type: String, required: true },
  type: { type: String, required: true }, // PREVENTIVE, CORRECTIVE, CALIBRATION, INSPECTION
  status: { type: String, required: true, default: 'SCHEDULED' }, // SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED
  performedBy: { type: String },
  notes: { type: String },
  scheduledDate: { type: Date, required: true },
  completedDate: { type: Date },
  cost: { type: Number, default: 0 },
  partsReplaced: [{ type: String }]
}, { timestamps: true });

export default mongoose.models.Maintenance || mongoose.model('Maintenance', MaintenanceSchema);
