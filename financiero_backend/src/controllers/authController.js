// src/controllers/authController.js — Recibe req/res y delega al service
import { authService } from '../services/authService.js';

// POST /api/auth/login
// Body: { email, password }
export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email y password son obligatorios' });

    const data = await authService.login(email, password);
    res.json({ success: true, data });
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
}

// POST /api/auth/logout
export async function logout(req, res) {
  try {
    await authService.logout();
    res.json({ success: true, message: 'Sesión cerrada correctamente' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

// POST /api/auth/register
// Body: { email, password, fullName }
export async function register(req, res) {
  try {
    const { email, password, fullName } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email y password son obligatorios' });

    const data = await authService.register(email, password, fullName);
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
}

// POST /api/auth/reset-password
// Body: { email, redirectTo }
export async function resetPassword(req, res) {
  try {
    const { email, redirectTo } = req.body;
    if (!email)
      return res.status(400).json({ success: false, message: 'Email es obligatorio' });

    await authService.resetPassword(email, redirectTo);
    res.json({ success: true, message: 'Correo de recuperación enviado' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
}

// GET /api/auth/me  — requiere Authorization: Bearer <token>
export async function getMe(req, res) {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];
    if (!token)
      return res.status(401).json({ success: false, message: 'Token requerido' });

    const usuario = await authService.getMe(token);
    res.json({ success: true, data: { usuario } });
  } catch (error) {
    res.status(401).json({ success: false, message: error.message });
  }
}
