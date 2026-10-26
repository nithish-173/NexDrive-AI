import express from 'express';
import * as simulationController from '../controllers/simulationController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/status', simulationController.getSimulationStatus);
router.post('/scenario', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), simulationController.setScenario);

export default router;
