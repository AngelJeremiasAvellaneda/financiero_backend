// src/controllers/pagosController.js
import { pagosService } from '../services/pagosService.js';

export async function getPagos(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const data = await pagosService.getByUser(req.user.id, limit);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function crearPago(req, res) {
  try {
    const { servicio, contrato, monto } = req.body;
    if (!servicio || !contrato || !monto)
      return res.status(400).json({ success: false, message: 'Faltan campos obligatorios' });

    const data = await pagosService.crear({ userId: req.user.id, servicio, contrato, monto });
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
