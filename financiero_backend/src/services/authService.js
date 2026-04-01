// src/services/authService.js — Lógica de autenticación con Supabase
import { supabase } from '../../lib/supabase.js';

export const authService = {
  async login(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error('Credenciales incorrectas. Inténtalo nuevamente.');
    return {
      usuario: {
        id:     data.user.id,
        email:  data.user.email,
        nombre: data.user.user_metadata?.full_name || 'Cliente'
      },
      token: data.session.access_token
    };
  },

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error('Error al cerrar sesión.');
  },

  async register(email, password, fullName) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });
    if (error) throw new Error(error.message);
    return { usuario: { id: data.user.id, email: data.user.email } };
  },

  async resetPassword(email, redirectTo) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
    if (error) throw new Error(error.message);
  },

  async getMe(token) {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) throw new Error('Token inválido o expirado.');
    return {
      id:     user.id,
      email:  user.email,
      nombre: user.user_metadata?.full_name || 'Cliente'
    };
  }
};
