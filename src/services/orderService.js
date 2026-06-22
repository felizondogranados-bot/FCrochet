import { supabase } from '../lib/supabase';
import { couponService } from './couponService';
import { calculateDiscounts } from '../utils/discountCalculator';

/**
 * Servicio de órdenes/pedidos integrado con la base de datos de Supabase.
 * Utiliza única y exclusivamente las columnas reales del esquema actual.
 */
export const orderService = {
  /**
   * Registra un nuevo pedido en Supabase con rollback en caso de falla.
   * @param {Object} orderData - Datos completos de la orden
   * @returns {Promise<Object>} Resultado de la creación con el ID generado
   */
  createOrder: async (orderData) => {
    let createdPedidoId = null;
    let appliedCouponId = null;
    let calculatedDiscount = 0;
    let hasWelcomeDiscount = false;
    let shouldReserveCoupon = false;

    // --- 1. CONSULTAR PERFIL DEL CLIENTE PARA DESCUENTO DE BIENVENIDA ---
    if (orderData.usuario_id) {
      try {
        const { data: profileData, error: profileError } = await supabase
          .from('perfiles')
          .select('descuento_bienvenida')
          .eq('id', orderData.usuario_id)
          .single();

        if (!profileError && profileData) {
          hasWelcomeDiscount = !!profileData.descuento_bienvenida;
        }
      } catch (err) {
        console.error("Error al consultar descuento de bienvenida en el perfil:", err);
      }
    }

    let coupon = null;
    // --- 2. VALIDACIÓN DE SEGURIDAD CRÍTICA DEL CUPÓN (Módulo de Seguridad) ---
    if (orderData.couponCode) {
      try {
        const cleanCode = orderData.couponCode.trim().toUpperCase();
        
        // Consultar el cupón directamente en Supabase (select seguro)
        const { data, error: couponError } = await supabase
          .from('cupones')
          .select('id, codigo, descripcion, tipo_descuento, valor_descuento, monto_minimo, una_vez_por_cliente, solo_registrados, fecha_inicio, fecha_fin, activo')
          .eq('codigo', cleanCode)
          .eq('eliminado', false)
          .maybeSingle();

        if (couponError) {
          console.error("Error al consultar cupón en BD:", couponError);
          return { success: false, error: "No fue posible validar el cupón en este momento." };
        }

        coupon = data;

        if (!coupon) {
          return { success: false, error: "El cupón ingresado no existe." };
        }

        if (!coupon.activo) {
          return { success: false, error: "El cupón promocional no está activo." };
        }

        // Validar vigencia de fechas
        const today = new Date().toISOString().split('T')[0];
        if (today < coupon.fecha_inicio || today > coupon.fecha_fin) {
          return { success: false, error: "El cupón ingresado ha expirado." };
        }

        // Validar monto mínimo (Módulo Extra 1)
        if (coupon.monto_minimo > 0 && orderData.subtotal < coupon.monto_minimo) {
          return { 
            success: false, 
            error: `Este cupón requiere una compra mínima de ₡${Number(coupon.monto_minimo).toLocaleString('es-CR')}.` 
          };
        }

        // Validar solo registrados (Módulo Extra 3)
        if (coupon.solo_registrados && !orderData.usuario_id) {
          return { success: false, error: "Inicia sesión para utilizar este cupón." };
        }

        // Validar uso único por cliente (Módulo Extra 2)
        if (coupon.una_vez_por_cliente && orderData.usuario_id) {
          const alreadyUsed = await couponService.checkCouponUsage(orderData.usuario_id, coupon.codigo);
          if (alreadyUsed) {
            return { success: false, error: "No puedes volver a utilizar este cupón." };
          }
        }

        appliedCouponId = coupon.id;

      } catch (err) {
        console.error("Excepción validando cupón:", err);
        return { success: false, error: "Ocurrió un error al procesar el cupón de descuento." };
      }
    }

    // --- 3. RECALCULAR DESCUENTO CENTRALIZADO ---
    const discountBreakdown = calculateDiscounts(orderData.subtotal, hasWelcomeDiscount, coupon);
    calculatedDiscount = discountBreakdown.totalDiscount;

    // --- 4. RESERVAR USO MEDIANTE RPC (Antes de crear pedido) ---
    // SOLO si el cupón realmente se aplicó según la lógica de negocio centralizada (y no fue anulado por la bienvenida)
    shouldReserveCoupon = !!(appliedCouponId && discountBreakdown.appliedCouponActive);
    if (shouldReserveCoupon) {
      try {
        const incrementSuccess = await couponService.incrementCouponUses(appliedCouponId);
        if (!incrementSuccess) {
          return { success: false, error: "El cupón se ha agotado en este momento." };
        }
      } catch (err) {
        console.error("Error al reservar el cupón:", err);
        return { success: false, error: "No fue posible aplicar el cupón en este momento." };
      }
    }

    // Calcular el total final recalculado de forma segura en backend/servicio
    const shipping = orderData.shipping || 0;
    const finalTotal = orderData.subtotal + shipping - calculatedDiscount;

    // Mapeo exacto de las columnas reales de la tabla 'pedidos'
    const payload = {
      nombre_cliente: orderData.customerName,
      telefono: orderData.phone,
      email: orderData.email,
      fecha_entrega: orderData.deliveryDate,
      franja_horaria: orderData.deliverySlot,
      metodo_entrega: orderData.deliveryMethod,
      direccion: orderData.address, // Objeto JSON { provincia, canton, distrito, exacta } o null
      observaciones: orderData.notes,
      subtotal: orderData.subtotal,
      descuento: calculatedDiscount, // Guardar descuento calculado de forma segura
      envio: shipping,
      total: finalTotal, // Guardar total recalculado de forma segura
      estado: "Pendiente",
      usuario_id: orderData.usuario_id,
      codigo_cupon: shouldReserveCoupon ? orderData.couponCode.trim().toUpperCase() : null, // Registrar código de cupón únicamente si se aplicó
      descuento_bienvenida_aplicado: discountBreakdown.appliedWelcome // Registrar si se aplicó el beneficio de bienvenida
    };

    console.log("Insertando Pedido en Supabase", payload);

    try {
      // --- 5. CREAR PEDIDO ---
      const { data: pedidoData, error: pedidoError } = await supabase
        .from('pedidos')
        .insert(payload)
        .select()
        .single();

      if (pedidoError) {
        console.error("Error al insertar pedido:", pedidoError);
        // Deshacer reserva del cupón si se reservó
        if (shouldReserveCoupon) {
          await couponService.decrementCouponUses(appliedCouponId).catch(() => {});
        }
        return { success: false, error: `Error al crear el pedido: ${pedidoError.message}` };
      }

      createdPedidoId = pedidoData.id;
      console.log("Pedido insertado con ID", createdPedidoId);

      // --- 6. REGISTRAR DETALLES ---
      const detalles = orderData.items.map(item => ({
        pedido_id: createdPedidoId,
        producto_id: item.id,
        cantidad: item.cantidad,
        precio_unitario: item.precio,
        subtotal: item.precio * item.cantidad,
        personalizacion: item.detallesPersonalizacion || null
      }));

      const { error: detallesError } = await supabase
        .from('detalle_pedido')
        .insert(detalles);

      if (detallesError) {
        console.error("Error al insertar detalles de pedido:", detallesError);
        // Rollback completo
        console.log("Aplicando rollback: eliminando pedido", createdPedidoId);
        await supabase.from('pedidos').delete().eq('id', createdPedidoId).catch(() => {});
        if (shouldReserveCoupon) {
          await couponService.decrementCouponUses(appliedCouponId).catch(() => {});
        }
        return { success: false, error: `Error al registrar los detalles: ${detallesError.message}` };
      }

      // --- 7. CONSUMIR EL BENEFICIO DE BIENVENIDA SI SE APLICÓ ---
      if (hasWelcomeDiscount && discountBreakdown.appliedWelcome) {
        const { error: profileUpdateError } = await supabase
          .from('perfiles')
          .update({ descuento_bienvenida: false })
          .eq('id', orderData.usuario_id);

        if (profileUpdateError) {
          console.error("Error al desactivar el descuento de bienvenida en el perfil:", profileUpdateError);
        }
      }

      // --- 8. FINALIZAR COMPRA ---
      return {
        success: true,
        orderId: createdPedidoId
      };
    } catch (err) {
      console.error("Excepción en creación del pedido:", err);
      // Rollback completo ante excepciones
      if (createdPedidoId) {
        await supabase.from('detalle_pedido').delete().eq('pedido_id', createdPedidoId).catch(() => {});
        await supabase.from('pedidos').delete().eq('id', createdPedidoId).catch(() => {});
      }
      if (shouldReserveCoupon) {
        await couponService.decrementCouponUses(appliedCouponId).catch(() => {});
      }
      return { success: false, error: `Ocurrió un error inesperado al procesar la compra: ${err.message}` };
    }
  },

  /**
   * Obtiene los pedidos del usuario actual incluyendo detalles.
   * @param {string} userId - ID del usuario autenticado
   * @returns {Promise<Array>} Lista de pedidos con detalles
   */
  getUserOrders: async (userId) => {
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, detalle_pedido(*)')
        .eq('usuario_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error Supabase", error);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error("Excepción en getUserOrders:", err);
      return [];
    }
  },

  /**
   * Obtiene todos los pedidos registrados en el sistema (solo Administrador).
   * @returns {Promise<Array>} Lista completa de pedidos
   */
  getAllOrders: async () => {
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .select('*, detalle_pedido(*)')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Error Supabase", error);
        return [];
      }
      return data || [];
    } catch (err) {
      console.error("Excepción en getAllOrders:", err);
      return [];
    }
  },

  /**
   * Actualiza el estado de un pedido (solo Administrador).
   * @param {string} orderId - ID del pedido
   * @param {string} newStatus - Nuevo estado del pedido
   * @returns {Promise<Object>} Resultado de la actualización
   */
  updateOrderStatus: async (orderId, newStatus) => {
    try {
      const { data, error } = await supabase
        .from('pedidos')
        .update({ estado: newStatus })
        .eq('id', orderId)
        .select();

      if (error) {
        console.error("Error Supabase", error);
        return { success: false, error: error.message };
      }
      return { success: true, data };
    } catch (err) {
      console.error("Excepción en updateOrderStatus:", err);
      return { success: false, error: err.message };
    }
  }
};

export default orderService;
