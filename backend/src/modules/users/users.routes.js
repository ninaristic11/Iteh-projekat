import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ROLES, ALL_ROLES } from '../../constants/roles.js';
import * as usersService from './users.service.js';

const router = Router();

const idParams = z.object({ id: z.coerce.number().int().positive() });

const listQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  role: z.enum(ALL_ROLES).optional(),
  isActive: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  search: z.string().trim().min(1).optional(),
});

router.use(requireAuth);

// GET /api/users?role=MEMBER&isActive=true&search=ana&page=1
router.get('/', requireRole(ROLES.ADMIN, ROLES.MODERATOR), validate({ query: listQuery }), async (req, res) => {
  res.json(await usersService.listUsers(req.valid.query));
});

// GET /api/users/:id
router.get('/:id', requireRole(ROLES.ADMIN, ROLES.MODERATOR), validate({ params: idParams }), async (req, res) => {
  res.json(await usersService.getUser(req.valid.params.id));
});

// PATCH /api/users/:id/status   { "isActive": false }
router.patch(
  '/:id/status',
  requireRole(ROLES.ADMIN, ROLES.MODERATOR),
  validate({ params: idParams, body: z.object({ isActive: z.boolean() }) }),
  async (req, res) => {
    res.json(await usersService.setStatus(req.user, req.valid.params.id, req.valid.body.isActive));
  },
);

// PATCH /api/users/:id/role   { "role": "LIBRARIAN" }
router.patch(
  '/:id/role',
  requireRole(ROLES.ADMIN),
  validate({ params: idParams, body: z.object({ role: z.enum(ALL_ROLES) }) }),
  async (req, res) => {
    res.json(await usersService.setRole(req.user, req.valid.params.id, req.valid.body.role));
  },
);

export default router;
