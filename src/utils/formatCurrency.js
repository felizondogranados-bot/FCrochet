/**
 * Formatea un número como moneda de Costa Rica (Colones).
 * Ejemplo: 2500 -> ₡2.500
 * @param {number} value - El número a formatear
 * @returns {string} El número formateado como colón costarricense
 */
export const formatCurrency = (value) => {
  const num = typeof value === 'number' ? value : parseFloat(value) || 0;
  
  // Usamos el formato es-CR para los colones
  return new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: 'CRC',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(num).replace(/\s/g, ''); // Quita espacios si los hay
};
