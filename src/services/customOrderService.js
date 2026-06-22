import { supabase } from '../lib/supabase';

/**
 * Servicio para gestionar Pedidos Personalizados ("Diseña tu Pedido").
 */
export const customOrderService = {
  /**
   * Guarda un pedido personalizado en Supabase.
   * @param {object} orderData - Datos recopilados en el configurador
   */
  async createCustomOrder(orderData) {
    const { data, error } = await supabase
      .from('pedidos_personalizados')
      .insert({
        usuario_id: orderData.usuarioId || null,
        nombre_cliente: orderData.nombreCliente,
        telefono: orderData.telefono || null,
        email: orderData.email || null,
        tipo_producto: orderData.tipoProducto,
        descripcion: orderData.descripcion || null,
        colores: orderData.colores || null,
        extras: orderData.extras || null,
        cantidad: orderData.cantidad || 1,
        precio_estimado: orderData.precioEstimado || 0,
        fecha_entrega: orderData.fechaEntrega || null,
        estado: 'Pendiente',
        observaciones_admin: null
      })
      .select()
      .single();

    if (error) {
      console.error("Error en createCustomOrder:", error);
      throw error;
    }
    return data;
  },

  /**
   * Obtiene los pedidos personalizados de un usuario específico.
   * @param {string} userId - ID del usuario autenticado
   */
  async getUserCustomOrders(userId) {
    if (!userId) throw new Error("ID de usuario requerido");

    const { data, error } = await supabase
      .from('pedidos_personalizados')
      .select('*')
      .eq('usuario_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error en getUserCustomOrders:", error);
      throw error;
    }
    return data;
  },

  /**
   * Obtiene todos los pedidos personalizados (exclusivo para administradores).
   */
  async getAllCustomOrders() {
    const { data, error } = await supabase
      .from('pedidos_personalizados')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error("Error en getAllCustomOrders:", error);
      throw error;
    }
    return data;
  },

  /**
   * Actualiza el estado y observaciones administrativas de un pedido personalizado.
   * @param {string} orderId - ID del pedido personalizado
   * @param {string} status - Nuevo estado
   * @param {string} adminNotes - Observaciones administrativas
   */
  async updateCustomOrderStatus(orderId, status, adminNotes) {
    const { data, error } = await supabase
      .from('pedidos_personalizados')
      .update({
        estado: status,
        observaciones_admin: adminNotes
      })
      .eq('id', orderId)
      .select()
      .single();

    if (error) {
      console.error("Error en updateCustomOrderStatus:", error);
      throw error;
    }
    return data;
  },

  /**
   * Elimina un pedido personalizado de la base de datos.
   * @param {string} orderId - ID del pedido a eliminar
   */
  async deleteCustomOrder(orderId) {
    const { error } = await supabase
      .from('pedidos_personalizados')
      .delete()
      .eq('id', orderId);

    if (error) {
      console.error("Error en deleteCustomOrder:", error);
      throw error;
    }
    return true;
  }
};
