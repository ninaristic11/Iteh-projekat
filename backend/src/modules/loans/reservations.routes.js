import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ROLES } from '../../constants/roles.js';
import * as loans from './loans.service.js';

const router = Router();
const idParams = z.object({ id: z.coerce.number().int().positive() });
const createBody = z.object({ bookId: z.number().int().positive() });
const decisionBody = z.object({ decision: z.enum(['ACCEPT', 'DECLINE']) });

router.use(requireAuth, requireRole(ROLES.MEMBER));

router.get('/mine', async (req, res) => {
  res.json(await loans.listMyReservations(req.user.id));
});

router.post('/', validate({ body: createBody }), async (req, res) => {
  const reservation = await loans.joinWaitlist(req.user.id, req.valid.body.bookId);
  res.status(201).json(reservation);
});

router.patch('/:id/decision', validate({ params: idParams, body: decisionBody }), async (req, res) => {
  res.json(await loans.decideOffer(req.user.id, req.valid.params.id, req.valid.body.decision));
});

router.delete('/:id', validate({ params: idParams }), async (req, res) => {
  res.json(await loans.cancelWaitlistEntry(req.user.id, req.valid.params.id));
});

export default router;
