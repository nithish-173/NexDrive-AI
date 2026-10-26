import express from 'express';
import * as historyController from '../controllers/historyController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/', historyController.getStatusHistory);
router.get('/sensors', historyController.getSensorHistory);
router.get('/audit', historyController.getUserAuditLogs);

export default router;
