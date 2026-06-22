import { supabase } from '../lib/supabase';

/**
 * Servicio para gestionar la información de perfil del usuario.
 */
export const profileService = {
  /**
   * Obtiene el perfil de un usuario por su ID.
   * @param {string} userId - ID del usuario en Supabase Auth
   */
  async getProfile(userId) {
    if (!userId) throw new Error("ID de usuario no proporcionado");
    
    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error(`Error al obtener perfil del usuario ${userId}:`, error);
      throw error;
    }
    return data;
  },

  /**
   * Actualiza el perfil de un usuario en la tabla 'perfiles'.
   * @param {string} userId - ID del usuario a actualizar
   * @param {object} profileData - Objeto con los campos a actualizar
   */
  async updateProfile(userId, profileData) {
    if (!userId) throw new Error("ID de usuario no proporcionado");

    // Limpiar campos para evitar guardar propiedades inexistentes o restringidas
    const allowedFields = [
      'nombre',
      'apellido',
      'telefono',
      'email',
      'provincia',
      'canton',
      'distrito',
      'direccion'
    ];

    const dataToUpdate = {};
    allowedFields.forEach(field => {
      if (profileData[field] !== undefined) {
        dataToUpdate[field] = profileData[field];
      }
    });

    const { data, error } = await supabase
      .from('perfiles')
      .update(dataToUpdate)
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error(`Error al actualizar perfil del usuario ${userId}:`, error);
      throw error;
    }

    return data;
  }
};
