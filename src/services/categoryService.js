import { supabase } from '../lib/supabase';

export const categoryService = {
  /**
   * Obtiene todas las categorías activas en el sistema.
   * 
   * @returns {Promise<Array>} Lista de categorías activas
   */
  getCategories: async () => {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .select('*')
        .eq('activa', true)
        .order('nombre', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error("Error en categoryService.getCategories:", error);
      throw error;
    }
  },

  /**
   * Obtiene los detalles de una categoría por su ID.
   * 
   * @param {number|string} id - ID de la categoría
   * @returns {Promise<Object>} Datos de la categoría
   */
  getCategoryById: async (id) => {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error(`Error en categoryService.getCategoryById(${id}):`, error);
      throw error;
    }
  }
};
