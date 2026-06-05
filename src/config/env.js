/**
 * Configuración de variables de entorno.
 * Si no hay un archivo .env, usa valores por defecto seguros para desarrollo.
 */
module.exports = {
  PORT: process.env.PORT || 8000,
  JWT_SECRET: process.env.JWT_SECRET || 'gastos_secret_dev_2026_cambiar_en_prod',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
};
