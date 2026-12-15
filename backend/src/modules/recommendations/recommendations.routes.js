
import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { ROLES } from '../../constants/roles.js';
import * as recommendationsService from './recommendations.service.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  requireRole(ROLES.MEMBER),
  async (req, res) => {
    const recommendations =
      await recommendationsService.getRecommendations(req.user.id);

    res.json(recommendations);
  },
);

export default router;
