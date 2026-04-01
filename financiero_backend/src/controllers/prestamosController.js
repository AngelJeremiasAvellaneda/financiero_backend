// src/controllers/prestamosController.js
import { prestamosService } from '../services/prestamosService.js';

export async function getPrestamos(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 5;
    const data = await prestamosService.getByUser(req.user.id, limit);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function crearPrestamo(req, res) {
  try {
    const { monto, plazoMeses, tasaAnual, cuotaMensual, proposito } = req.body;
    if (!monto || !plazoMeses || !tasaAnual || !cuotaMensual)
      return res.status(400).json({ success: false, message: 'Faltan campos obligatorios' });

    const data = await prestamosService.crear({
      userId: req.user.id, monto, plazoMeses, tasaAnual, cuotaMensual, proposito
    });
    res.status(201).json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
