import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ROLES } from '../../constants/roles.js';
import { listActivities, listActionTypes } from './audit.service.js';

const router = Router();

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  userId: z.coerce.number().int().positive().optional(),
  action: z.string().trim().min(1).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
});

router.use(requireAuth, requireRole(ROLES.ADMIN, ROLES.MODERATOR));

// GET /api/audit-log?page=1&pageSize=20&userId=3&action=USER_LOGGED_IN&from=2026-01-01&to=2026-12-31
router.get('/', validate({ query: listQuery }), async (req, res) => {
  res.json(await listActivities(req.valid.query));
});

// GET /api/audit-log/actions  (lista akcija za filter u UI-ju)
router.get('/actions', async (_req, res) => {
  res.json(await listActionTypes());
});

export default router;
