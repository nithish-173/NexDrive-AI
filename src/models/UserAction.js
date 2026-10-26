import mongoose from 'mongoose';

const UserActionSchema = new mongoose.Schema({
  actionId: { type: String, required: true, unique: true, index: true },
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userRole: { type: String, required: true },
  actionType: { type: String, required: true, index: true }, // CONNECT, DISCONNECT, RESET, MANUAL_OVERRIDE, DIAGNOSTIC_EXEC, SIMULATION_CHANGE, CONFIG_UPDATE
  deviceId: { type: String, index: true },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  result: { type: String, default: 'SUCCESS' }, // SUCCESS, FAILED, REJECTED
  timestamp: { type: Date, default: Date.now, index: true }
}, { timestamps: false });

export default mongoose.models.UserAction || mongoose.model('UserAction', UserActionSchema);
