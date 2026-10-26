import Maintenance from '../models/Maintenance.js';

let inMemoryMaintenance = [
  {
    recordId: 'MNT-101',
    deviceId: 'esp32-main-01',
    title: 'Quarterly Calibration of DS18B20 & IMU Sensors',
    type: 'CALIBRATION',
    status: 'COMPLETED',
    performedBy: 'Eng. Alex Vance',
    notes: 'Recalibrated thermal offset by +0.2°C',
    scheduledDate: new Date(Date.now() - 86400000 * 7),
    completedDate: new Date(Date.now() - 86400000 * 7),
    cost: 150
  },
  {
    recordId: 'MNT-102',
    deviceId: 'motor-ctrl-01',
    title: 'Conveyor Drive Motor Brush Inspection',
    type: 'PREVENTIVE',
    status: 'SCHEDULED',
    performedBy: 'Tech. Sarah Connor',
    notes: 'Inspect motor brushes and lubricate primary bearing assembly',
    scheduledDate: new Date(Date.now() + 86400000 * 3),
    cost: 300
  }
];

export const getMaintenance = async (req, res, next) => {
  try {
    const dbItems = await Maintenance.find().sort({ scheduledDate: -1 }).catch(() => null);
    res.json({ success: true, count: dbItems?.length || inMemoryMaintenance.length, records: dbItems && dbItems.length > 0 ? dbItems : inMemoryMaintenance });
  } catch (err) {
    next(err);
  }
};

export const createMaintenance = async (req, res, next) => {
  try {
    const record = {
      recordId: `MNT-${Date.now()}`,
      ...req.body,
      createdAt: new Date()
    };
    inMemoryMaintenance.unshift(record);
    await Maintenance.create(record).catch(() => {});
    res.json({ success: true, record });
  } catch (err) {
    next(err);
  }
};
