// src/routes/cuentasRoutes.js
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { getCuentas, getAhorro, getCuentaAhorro } from '../controllers/cuentasController.js';

const router = Router();
router.use(requireAuth);

router.get('/', getCuentas);
router.get('/ahorro', getAhorro);
router.get('/ahorro/cuenta', getCuentaAhorro);

export default router;
