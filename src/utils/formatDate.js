/**
 * Formatea una fecha a un formato legible en español.
 * Ejemplo: "2026-06-20" -> "20 de junio de 2026"
 * @param {string|Date} dateVal - Fecha a formatear
 * @returns {string} Fecha formateada en español
 */
export const formatDate = (dateVal) => {
  if (!dateVal) return "";
  const date = dateVal instanceof Date ? dateVal : new Date(dateVal);
  
  if (isNaN(date.getTime())) return String(dateVal);
  
  return new Intl.DateTimeFormat('es-CR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
};
