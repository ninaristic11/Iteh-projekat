import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { ROLES } from '../../constants/roles.js';
import * as loans from './loans.service.js';

const router = Router();
const idParams = z.object({ id: z.coerce.number().int().positive() });
const pageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
const loanQuery = pageQuery.extend({ status: z.enum(['ACTIVE', 'RETURNED']).optional() });
const issueBody = z.object({
  memberId: z.number().int().positive(),
  copyId: z.number().int().positive(),
  dueAt: z.coerce.date(),
});

router.use(requireAuth);

router.get('/members', requireRole(ROLES.LIBRARIAN), validate({ query: z.object({ search: z.string().trim().min(2) }) }), async (req, res) => {
  res.json(await loans.searchActiveMembers(req.valid.query.search));
});

router.get('/mine', requireRole(ROLES.MEMBER), validate({ query: pageQuery }), async (req, res) => {
  res.json(await loans.listMyLoans(req.user.id, req.valid.query));
});

router.get('/', requireRole(ROLES.LIBRARIAN), validate({ query: loanQuery }), async (req, res) => {
  res.json(await loans.listLoans(req.valid.query));
});

router.post('/', requireRole(ROLES.LIBRARIAN), validate({ body: issueBody }), async (req, res) => {
  const loan = await loans.issueLoan(req.valid.body, req.user.id);
  res.status(201).json(loan);
});

router.post('/:id/return', requireRole(ROLES.LIBRARIAN), validate({ params: idParams }), async (req, res) => {
  res.json(await loans.returnLoan(req.valid.params.id, req.user.id));
});

export default router;
