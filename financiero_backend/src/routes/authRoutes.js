// src/routes/authRoutes.js — Define las URLs de autenticación
import { Router } from 'express';
import { login, logout, register, resetPassword, getMe } from '../controllers/authController.js';

const router = Router();

// POST /api/auth/login      → { email, password }
router.post('/login', login);

// POST /api/auth/logout
router.post('/logout', logout);

// POST /api/auth/register   → { email, password, fullName }
router.post('/register', register);

// POST /api/auth/reset-password → { email, redirectTo }
router.post('/reset-password', resetPassword);

// GET  /api/auth/me         → Authorization: Bearer <token>
router.get('/me', getMe);

export default router;


