import express from 'express';
import * as configController from '../controllers/configController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

router.get('/', configController.getConfiguration);
router.put('/', requireRole(['ADMIN']), configController.updateConfiguration);

export default router;
