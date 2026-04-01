// src/routes/transaccionesRoutes.js
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { getRecientes, getTransacciones, getByCuenta } from '../controllers/transaccionesController.js';

const router = Router();
router.use(requireAuth);

// GET /api/transacciones/recientes?limit=5
router.get('/recientes', getRecientes);

// GET /api/transacciones?tipo=&desde=&hasta=
router.get('/', getTransacciones);

// GET /api/transacciones/cuenta/:cuentaId?limit=10
router.get('/cuenta/:cuentaId', getByCuenta);

export default router;
