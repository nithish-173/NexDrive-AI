import express from 'express';
import * as diagnosticController from '../controllers/diagnosticController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/', diagnosticController.getDiagnosticsHistory);
router.post('/run', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), diagnosticController.runDiagnostics);
router.post('/run/:id', requireRole(['ADMIN', 'OPERATOR', 'MAINTENANCE']), diagnosticController.runDiagnostics);

export default router;
