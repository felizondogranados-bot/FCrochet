/**
 * Genera un identificador único con prefijo para el carrito o pedidos.
 * @param {string} prefix - Prefijo para el ID
 * @returns {string} ID único generado
 */
export const generateId = (prefix = 'fc') => {
  return `${prefix}_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
};
