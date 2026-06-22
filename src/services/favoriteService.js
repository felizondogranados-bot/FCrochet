/**
 * Servicio para sincronización de favoritos listo para Supabase.
 * Actualmente interactúa asíncronamente con LocalStorage.
 */
export const favoriteService = {
  /**
   * Obtiene la lista de IDs favoritos del usuario.
   * @returns {Promise<Array>} Lista de IDs favoritos
   */
  getFavorites: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const local = localStorage.getItem('fc_favorites');
        resolve(local ? JSON.parse(local) : []);
      }, 150);
    });
  },

  /**
   * Guarda/Sincroniza la lista de favoritos.
   * @param {Array} ids - Listado de IDs favoritos
   * @returns {Promise<Object>} Resultado del guardado
   */
  saveFavorites: async (ids) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        localStorage.setItem('fc_favorites', JSON.stringify(ids));
        resolve({ success: true });
      }, 150);
    });
  }
};
