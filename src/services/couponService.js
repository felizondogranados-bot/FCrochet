import { supabase } from '../lib/supabase';

export const couponService = {
  /**
   * Obtiene todos los cupones activos (no eliminados) para el panel administrativo.
   * Llama a la función RPC segura 'get_coupons_admin'.
   */
  getCoupons: async () => {
    try {
      const { data, error } = await supabase.rpc('get_coupons_admin');
      if (error) {
        // Fallback: si la función RPC no existe, intenta lectura normal de la tabla
        console.warn("RPC 'get_coupons_admin' no disponible, reintentando consulta directa:", error.message);
        const { data: directData, error: directError } = await supabase
          .from('cupones')
          .select('*')
          .eq('eliminado', false)
          .order('created_at', { ascending: false });
        
        if (directError) throw directError;
        return directData || [];
      }
      return data || [];
    } catch (error) {
      console.error("Error en couponService.getCoupons:", error);
      throw error;
    }
  },

  /**
   * Obtiene un cupón por su código público (para validaciones de checkout).
   * Respeta CLS (las columnas usos_actuales y usos_maximos no serán devueltas si el RLS/CLS está activo).
   */
  getCouponByCode: async (code) => {
    try {
      if (!code) return null;
      const cleanCode = code.trim().toUpperCase();
      
      const { data, error } = await supabase
        .from('cupones')
        .select('id, codigo, descripcion, tipo_descuento, valor_descuento, monto_minimo, una_vez_por_cliente, solo_registrados, fecha_inicio, fecha_fin, activo')
        .eq('codigo', cleanCode)
        .eq('eliminado', false)
        .maybeSingle();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error(`Error en couponService.getCouponByCode(${code}):`, error);
      throw error;
    }
  },

  /**
   * Verifica si un cliente ya ha utilizado un cupón específico consultando la tabla 'pedidos'.
   */
  checkCouponUsage: async (userId, couponCode) => {
    try {
      if (!userId || !couponCode) return false;
      const { data, error, count } = await supabase
        .from('pedidos')
        .select('id', { count: 'exact' })
        .eq('usuario_id', userId)
        .eq('codigo_cupon', couponCode.trim().toUpperCase())
        .limit(1);

      if (error) throw error;
      return (count || data?.length || 0) > 0;
    } catch (error) {
      console.error("Error en couponService.checkCouponUsage:", error);
      return false; // Fallback seguro
    }
  },

  /**
   * Incrementa los usos de un cupón de forma atómica.
   * Llama a la función RPC 'increment_coupon_uses_safe'.
   */
  incrementCouponUses: async (couponId) => {
    try {
      const { data, error } = await supabase.rpc('increment_coupon_uses_safe', { coupon_id: couponId });
      if (error) {
        console.warn("RPC 'increment_coupon_uses_safe' no disponible, ejecutando actualización clásica:", error.message);
        // Fallback clásico si la función RPC no existe
        const { data: coupon, error: getError } = await supabase
          .from('cupones')
          .select('usos_actuales, usos_maximos')
          .eq('id', couponId)
          .single();
        
        if (getError) throw getError;
        
        if (coupon.usos_maximos !== null && coupon.usos_actuales >= coupon.usos_maximos) {
          return false; // Agotado
        }

        const { error: updateError } = await supabase
          .from('cupones')
          .update({ usos_actuales: (coupon.usos_actuales || 0) + 1 })
          .eq('id', couponId);

        if (updateError) throw updateError;
        return true;
      }
      return !!data;
    } catch (error) {
      console.error("Error en couponService.incrementCouponUses:", error);
      return false;
    }
  },

  /**
   * Decrementa los usos de un cupón (libera reserva).
   * Llama a la función RPC 'decrement_coupon_uses'.
   */
  decrementCouponUses: async (couponId) => {
    try {
      const { error } = await supabase.rpc('decrement_coupon_uses', { coupon_id: couponId });
      if (error) {
        console.warn("RPC 'decrement_coupon_uses' no disponible, ejecutando actualización clásica:", error.message);
        // Fallback clásico
        const { data: coupon, error: getError } = await supabase
          .from('cupones')
          .select('usos_actuales')
          .eq('id', couponId)
          .single();
        if (getError) throw getError;
        
        const { error: updateError } = await supabase
          .from('cupones')
          .update({ usos_actuales: Math.max(0, (coupon.usos_actuales || 0) - 1) })
          .eq('id', couponId);
        if (updateError) throw updateError;
      }
      return true;
    } catch (error) {
      console.error("Error en couponService.decrementCouponUses:", error);
      return false;
    }
  },

  /**
   * Crea un nuevo cupón en Supabase.
   */
  createCoupon: async (couponData) => {
    try {
      const payload = {
        codigo: couponData.codigo.trim().toUpperCase(),
        descripcion: couponData.descripcion || null,
        tipo_descuento: couponData.tipo_descuento,
        valor_descuento: Number(couponData.valor_descuento),
        monto_minimo: Number(couponData.monto_minimo || 0),
        una_vez_por_cliente: !!couponData.una_vez_por_cliente,
        solo_registrados: !!couponData.solo_registrados,
        fecha_inicio: couponData.fecha_inicio,
        fecha_fin: couponData.fecha_fin,
        usos_maximos: couponData.usos_maximos ? Number(couponData.usos_maximos) : null,
        usos_actuales: 0,
        activo: couponData.activo !== false,
        eliminado: false
      };

      const { data, error } = await supabase
        .from('cupones')
        .insert(payload)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error en couponService.createCoupon:", error);
      throw error;
    }
  },

  /**
   * Actualiza los datos de un cupón existente.
   */
  updateCoupon: async (couponId, couponData) => {
    try {
      const payload = {
        codigo: couponData.codigo.trim().toUpperCase(),
        descripcion: couponData.descripcion || null,
        tipo_descuento: couponData.tipo_descuento,
        valor_descuento: Number(couponData.valor_descuento),
        monto_minimo: Number(couponData.monto_minimo || 0),
        una_vez_por_cliente: !!couponData.una_vez_por_cliente,
        solo_registrados: !!couponData.solo_registrados,
        fecha_inicio: couponData.fecha_inicio,
        fecha_fin: couponData.fecha_fin,
        usos_maximos: couponData.usos_maximos ? Number(couponData.usos_maximos) : null
      };

      const { data, error } = await supabase
        .from('cupones')
        .update(payload)
        .eq('id', couponId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error(`Error en couponService.updateCoupon(${couponId}):`, error);
      throw error;
    }
  },

  /**
   * Activa o desactiva un cupón.
   */
  toggleCouponStatus: async (couponId, status) => {
    try {
      const { data, error } = await supabase
        .from('cupones')
        .update({ activo: status })
        .eq('id', couponId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error(`Error en couponService.toggleCouponStatus(${couponId}):`, error);
      throw error;
    }
  },

  /**
   * Elimina lógicamente un cupón (eliminado = true).
   */
  deleteCoupon: async (couponId) => {
    try {
      const { data, error } = await supabase
        .from('cupones')
        .update({ eliminado: true })
        .eq('id', couponId)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data };
    } catch (error) {
      console.error(`Error en couponService.deleteCoupon(${couponId}):`, error);
      throw error;
    }
  }
};
