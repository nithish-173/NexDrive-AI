import express from 'express';
import * as hardwareController from '../controllers/hardwareController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', hardwareController.getDevices);
router.get('/:id', hardwareController.getDeviceById);
router.post('/:id/connect', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), hardwareController.connectDevice);
router.post('/:id/disconnect', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), hardwareController.disconnectDevice);
router.post('/:id/reset', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), hardwareController.resetDevice);
router.post('/:id/command', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), hardwareController.sendCommand);

export default router;
