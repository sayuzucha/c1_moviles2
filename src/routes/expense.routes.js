const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
} = require('../controllers/expense.controller');

const router = express.Router();

// Todas las rutas de gastos requieren autenticación
// authMiddleware verifica el JWT en cada petición
router.use(authMiddleware);

// GET    /api/expenses         — Listar todos los gastos del usuario
// POST   /api/expenses         — Crear nuevo gasto
// GET    /api/expenses/:id     — Ver un gasto por ID
// PUT    /api/expenses/:id     — Actualizar gasto
// DELETE /api/expenses/:id     — Eliminar gasto
router.get('/',     getExpenses);
router.post('/',    createExpense);
router.get('/:id',  getExpenseById);
router.put('/:id',  updateExpense);
router.delete('/:id', deleteExpense);

module.exports = router;
