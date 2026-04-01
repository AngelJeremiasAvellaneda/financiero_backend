// src/routes/pagosRoutes.js
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { getPagos, crearPago } from '../controllers/pagosController.js';

const router = Router();
router.use(requireAuth);

router.get('/', getPagos);
router.post('/', crearPago);

export default router;
