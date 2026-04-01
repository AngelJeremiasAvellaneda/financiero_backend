// src/services/prestamosService.js
import { supabase } from '../../lib/supabase.js';

export const prestamosService = {
  async getByUser(userId, limit = 5) {
    const { data, error } = await supabase
      .from('solicitudes_prestamo').select('*')
      .eq('user_id', userId).order('created_at', { ascending: false }).limit(limit);
    if (error) throw new Error(error.message);
    return data;
  },

  async crear({ userId, monto, plazoMeses, tasaAnual, cuotaMensual, proposito }) {
    const { data, error } = await supabase
      .from('solicitudes_prestamo')
      .insert({
        user_id: userId, monto,
        plazo_meses: plazoMeses, tasa_anual: tasaAnual,
        cuota_mensual: cuotaMensual, proposito, estado: 'pendiente'
      }).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
};
