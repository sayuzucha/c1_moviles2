const ExpenseModel = require('../models/expense.model');

// Categorías válidas — deben coincidir con las de la app Flutter
const VALID_CATEGORIES = [
  'Comida', 'Transporte', 'Salud', 'Ocio',
  'Educación', 'Hogar', 'Ropa', 'Otros',
];

/**
 * Valida los campos de un gasto.
 * @returns {string|null} Mensaje de error o null si todo está bien
 */
function validateExpense({ description, amount, category, date }) {
  if (!description || description.trim().length === 0) {
    return 'La descripción es requerida';
  }
  if (amount === undefined || amount === null) {
    return 'El monto es requerido';
  }
  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return 'El monto debe ser un número mayor a 0';
  }
  if (!category || !VALID_CATEGORIES.includes(category)) {
    return `Categoría inválida. Opciones: ${VALID_CATEGORIES.join(', ')}`;
  }
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return 'La fecha es requerida en formato YYYY-MM-DD';
  }
  return null;
}

/**
 * GET /api/expenses
 * Obtiene todos los gastos del usuario autenticado.
 * Response 200: Array de gastos
 */
function getExpenses(req, res) {
  try {
    const expenses = ExpenseModel.findAllByUser(req.user.id);
    return res.status(200).json(expenses);
  } catch (err) {
    console.error('[getExpenses]', err.message);
    return res.status(500).json({ message: 'Error al obtener gastos' });
  }
}

/**
 * GET /api/expenses/:id
 * Obtiene un gasto específico por ID (debe pertenecer al usuario).
 * Response 200: Gasto | 404: No encontrado
 */
function getExpenseById(req, res) {
  try {
    const expense = ExpenseModel.findByIdAndUser(
      parseInt(req.params.id),
      req.user.id
    );
    if (!expense) {
      return res.status(404).json({ message: 'Gasto no encontrado' });
    }
    return res.status(200).json(expense);
  } catch (err) {
    console.error('[getExpenseById]', err.message);
    return res.status(500).json({ message: 'Error al obtener el gasto' });
  }
}

/**
 * POST /api/expenses
 * Crea un nuevo gasto.
 * Body: { description, amount, category, date, notes? }
 * Response 201: Gasto creado
 */
function createExpense(req, res) {
  try {
    const { description, amount, category, date, notes } = req.body;

    const error = validateExpense({ description, amount, category, date });
    if (error) return res.status(400).json({ message: error });

    const expense = ExpenseModel.create(req.user.id, {
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date,
      notes: notes ? notes.trim() : null,
    });

    return res.status(201).json(expense);
  } catch (err) {
    console.error('[createExpense]', err.message);
    return res.status(500).json({ message: 'Error al crear el gasto' });
  }
}

/**
 * PUT /api/expenses/:id
 * Actualiza un gasto existente del usuario.
 * Body: { description, amount, category, date, notes? }
 * Response 200: Gasto actualizado | 404: No encontrado
 */
function updateExpense(req, res) {
  try {
    const { description, amount, category, date, notes } = req.body;

    const error = validateExpense({ description, amount, category, date });
    if (error) return res.status(400).json({ message: error });

    const updated = ExpenseModel.update(
      parseInt(req.params.id),
      req.user.id,
      {
        description: description.trim(),
        amount: parseFloat(amount),
        category,
        date,
        notes: notes ? notes.trim() : null,
      }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Gasto no encontrado' });
    }

    return res.status(200).json(updated);
  } catch (err) {
    console.error('[updateExpense]', err.message);
    return res.status(500).json({ message: 'Error al actualizar el gasto' });
  }
}

/**
 * DELETE /api/expenses/:id
 * Elimina un gasto del usuario.
 * Response 204: Sin contenido | 404: No encontrado
 */
function deleteExpense(req, res) {
  try {
    const deleted = ExpenseModel.delete(parseInt(req.params.id), req.user.id);

    if (!deleted) {
      return res.status(404).json({ message: 'Gasto no encontrado' });
    }

    return res.status(204).send(); // 204 No Content — eliminado correctamente
  } catch (err) {
    console.error('[deleteExpense]', err.message);
    return res.status(500).json({ message: 'Error al eliminar el gasto' });
  }
}

module.exports = {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
};
