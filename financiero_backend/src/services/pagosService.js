// src/services/pagosService.js
import { supabase } from '../../lib/supabase.js';

export const pagosService = {
  async getByUser(userId, limit = 10) {
    const { data, error } = await supabase
      .from('pagos').select('*')
      .eq('user_id', userId).order('fecha', { ascending: false }).limit(limit);
    if (error) throw new Error(error.message);
    return data;
  },

  async crear({ userId, servicio, contrato, monto }) {
    const { data, error } = await supabase
      .from('pagos')
      .insert({
        user_id: userId, servicio,
        numero_contrato: contrato, monto, estado: 'completado'
      }).select().single();
    if (error) throw new Error(error.message);
    return data;
  }
};
