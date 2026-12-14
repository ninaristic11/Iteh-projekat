import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { ROLES } from '../../constants/roles.js';
import * as analyticsService from './analytics.service.js';

const router = Router();

router.use(requireAuth);

// GET /api/analytics
router.get(
  '/',
  requireRole(ROLES.ADMIN, ROLES.LIBRARIAN),
  async (_req, res) => {
    res.json(await analyticsService.getAnalytics());
  },
);

export default router;