// src/routes/prestamosRoutes.js
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { getPrestamos, crearPrestamo } from '../controllers/prestamosController.js';

const router = Router();
router.use(requireAuth);

router.get('/', getPrestamos);
router.post('/', crearPrestamo);

export default router;
