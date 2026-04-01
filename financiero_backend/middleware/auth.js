import { supabase } from '../lib/supabase.js';

/**
 * Verifica el JWT de Supabase enviado en el header Authorization.
 * Adjunta el usuario autenticado en req.user.
 */
export async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.split('Bearer ')[1];
  if (!token) return res.status(401).json({ error: 'No autorizado' });

  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return res.status(401).json({ error: 'Token inválido' });

  req.user = user;
  next();
}
