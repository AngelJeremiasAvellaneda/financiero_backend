// src/services/cuentasService.js
import { supabase } from '../../lib/supabase.js';

export const cuentasService = {
  async getByUser(userId) {
    const { data, error } = await supabase
      .from('cuentas').select('*').eq('user_id', userId).order('tipo');
    if (error) throw new Error(error.message);
    return data;
  },

  async getAhorro(userId) {
    const { data, error } = await supabase
      .from('cuentas_ahorro').select('*').eq('user_id', userId).single();
    if (error && error.code !== 'PGRST116') throw new Error(error.message);
    return data || null;
  },

  async getCuentaAhorro(userId) {
    const { data, error } = await supabase
      .from('cuentas').select('*').eq('user_id', userId).eq('tipo', 'ahorro').single();
    if (error && error.code !== 'PGRST116') throw new Error(error.message);
    return data || null;
  }
};
