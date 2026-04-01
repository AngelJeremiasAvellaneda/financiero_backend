// src/controllers/cuentasController.js
import { cuentasService } from '../services/cuentasService.js';

export async function getCuentas(req, res) {
  try {
    const data = await cuentasService.getByUser(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getAhorro(req, res) {
  try {
    const data = await cuentasService.getAhorro(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getCuentaAhorro(req, res) {
  try {
    const data = await cuentasService.getCuentaAhorro(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
