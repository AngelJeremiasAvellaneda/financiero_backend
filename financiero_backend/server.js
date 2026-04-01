// server.js — Punto de entrada del servidor Node.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes         from './src/routes/authRoutes.js';
import cuentasRoutes      from './src/routes/cuentasRoutes.js';
import transaccionesRoutes from './src/routes/transaccionesRoutes.js';
import prestamosRoutes    from './src/routes/prestamosRoutes.js';
import pagosRoutes        from './src/routes/pagosRoutes.js';

const app = express();

const _allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5500')
  .split(',').map(o => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    // Permitir requests sin origin (Postman, curl) y los orígenes configurados
    if (!origin || _allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error(`CORS bloqueado para: ${origin}`));
  },
  credentials: true
}));
app.use(express.json());

// Ruta de prueba: GET http://localhost:3000/
app.get('/', (_req, res) => {
  res.json({ mensaje: 'API Portal Mi Banco funcionando correctamente' });
});

app.use('/api/auth',          authRoutes);
app.use('/api/cuentas',       cuentasRoutes);
app.use('/api/transacciones', transaccionesRoutes);
app.use('/api/prestamos',     prestamosRoutes);
app.use('/api/pagos',         pagosRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor corriendo en http://localhost:${PORT}`));
