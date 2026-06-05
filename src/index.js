const express = require('express');
const cors = require('cors');

const { PORT } = require('./config/env');
const { initDatabase } = require('./config/database');
const authRoutes = require('./routes/auth.routes');
const expenseRoutes = require('./routes/expense.routes');

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Rutas
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'API de gastos funcionando correctamente' });
});
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);

// 404
app.use((_req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Error global
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message);
  res.status(500).json({ message: 'Error interno del servidor' });
});

// Inicializar DB y arrancar servidor
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log('');
    console.log('🚀 Servidor corriendo en http://localhost:' + PORT);
    console.log('');
    console.log('📋 Endpoints disponibles:');
    console.log('   GET    /api/health');
    console.log('   POST   /api/auth/register');
    console.log('   POST   /api/auth/login');
    console.log('   GET    /api/expenses');
    console.log('   POST   /api/expenses');
    console.log('   PUT    /api/expenses/:id');
    console.log('   DELETE /api/expenses/:id');
    console.log('');
    console.log('📱 Emulador Android → http://10.0.2.2:' + PORT + '/api');
    console.log('');
  });
}).catch(err => {
  console.error('Error al inicializar la base de datos:', err);
  process.exit(1);
});
