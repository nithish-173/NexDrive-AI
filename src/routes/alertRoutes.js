import express from 'express';
import * as alertController from '../controllers/alertController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/', alertController.getAlerts);
router.post('/:id/acknowledge', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), alertController.acknowledgeAlert);
router.post('/:id/resolve', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), alertController.resolveAlert);

export default router;
