// src/controllers/transaccionesController.js
import { transaccionesService } from '../services/transaccionesService.js';

export async function getRecientes(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const data = await transaccionesService.getRecientes(req.user.id, limit);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getTransacciones(req, res) {
  try {
    const { tipo, desde, hasta } = req.query;
    const data = await transaccionesService.getConFiltros(req.user.id, { tipo, desde, hasta });
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getByCuenta(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const data = await transaccionesService.getByCuenta(req.user.id, req.params.cuentaId, limit);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
