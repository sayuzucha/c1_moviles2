const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const UserModel = require('../models/user.model');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');

/**
 * Genera un token JWT con los datos del usuario.
 * @param {object} user - { id, name, email }
 * @returns {string} Token firmado
 */
function generateToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

/**
 * POST /api/auth/register
 * Registra un nuevo usuario.
 * Body: { name, email, password }
 * Response 201: { id, name, email, token }
 */
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    // Validaciones básicas
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Nombre, correo y contraseña son requeridos' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'La contraseña debe tener al menos 8 caracteres' });
    }
    if (!email.includes('@')) {
      return res.status(400).json({ message: 'Correo electrónico no válido' });
    }

    // Verificar que el email no esté en uso
    const existing = UserModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({ message: 'Este correo ya está registrado' });
    }

    // Hashear la contraseña con bcrypt (10 rondas de sal)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear usuario en la base de datos
    const user = UserModel.create(name.trim(), email.toLowerCase().trim(), hashedPassword);

    // Generar y responder con el token
    const token = generateToken(user);

    return res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (err) {
    console.error('[register]', err.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
}

/**
 * POST /api/auth/login
 * Inicia sesión con email y contraseña.
 * Body: { email, password }
 * Response 200: { id, name, email, token }
 */
async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Correo y contraseña son requeridos' });
    }

    // Buscar usuario por email
    const user = UserModel.findByEmail(email.toLowerCase().trim());
    if (!user) {
      // Mismo mensaje para email/contraseña incorrectos (seguridad)
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    // Verificar contraseña con bcrypt
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
      token,
    });
  } catch (err) {
    console.error('[login]', err.message);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
}

module.exports = { register, login };
