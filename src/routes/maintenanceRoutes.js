import express from 'express';
import * as maintenanceController from '../controllers/maintenanceController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/', maintenanceController.getMaintenance);
router.post('/', requireRole(['ADMIN', 'MAINTENANCE']), maintenanceController.createMaintenance);

export default router;
