// src/services/transaccionesService.js
import { supabase } from '../../lib/supabase.js';

export const transaccionesService = {
  async getRecientes(userId, limit = 5) {
    const { data, error } = await supabase
      .from('transacciones').select('*')
      .eq('user_id', userId).order('fecha', { ascending: false }).limit(limit);
    if (error) throw new Error(error.message);
    return data;
  },

  async getConFiltros(userId, { tipo, desde, hasta } = {}) {
    let query = supabase
      .from('transacciones')
      .select('*, cuentas(tipo, numero_cuenta)')
      .eq('user_id', userId).order('fecha', { ascending: false }).limit(20);
    if (tipo)  query = query.eq('tipo', tipo);
    if (desde) query = query.gte('fecha', desde);
    if (hasta) query = query.lte('fecha', hasta + 'T23:59:59');
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data;
  },

  async getByCuenta(userId, cuentaId, limit = 10) {
    const { data, error } = await supabase
      .from('transacciones').select('*')
      .eq('user_id', userId).eq('cuenta_id', cuentaId)
      .order('fecha', { ascending: false }).limit(limit);
    if (error) throw new Error(error.message);
    return data;
  }
};
