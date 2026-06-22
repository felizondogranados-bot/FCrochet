/**
 * Calcula los descuentos encadenados de Flowers Crochet.
 * Aplica primero el descuento de bienvenida (10%) y posteriormente el cupón promocional sobre el remanente.
 * 
 * @param {number} subtotal - Subtotal de los productos en el carrito.
 * @param {boolean} hasWelcomeDiscount - Indica si el cliente es apto para descuento de bienvenida.
 * @param {Object|null} coupon - Objeto del cupón obtenido de la base de datos.
 * @returns {Object} Desglose detallado de los descuentos y totales.
 */
export function calculateDiscounts(subtotal, hasWelcomeDiscount, coupon) {
  // 1. Calcular opción de Descuento de Bienvenida (10%)
  const welcomeOption = hasWelcomeDiscount ? Math.round(subtotal * 0.10) : 0;

  // 2. Calcular opción de Cupón Promocional
  let couponOption = 0;
  if (coupon && coupon.activo) {
    const minAmount = Number(coupon.monto_minimo || 0);
    if (minAmount === 0 || subtotal >= minAmount) {
      if (coupon.tipo_descuento === 'porcentaje') {
        couponOption = Math.round(subtotal * (Number(coupon.valor_descuento) / 100));
      } else if (coupon.tipo_descuento === 'monto_fijo') {
        couponOption = Number(coupon.valor_descuento);
      }
      // El descuento no puede superar el subtotal
      couponOption = Math.min(couponOption, subtotal);
    }
  }

  // 3. Comparar y aplicar el descuento de mayor beneficio (No acumular)
  let welcomeDiscount = 0;
  let couponDiscount = 0;
  let appliedWelcome = false;
  let appliedCouponActive = false;

  if (welcomeOption > 0 || couponOption > 0) {
    if (welcomeOption >= couponOption) {
      welcomeDiscount = welcomeOption;
      appliedWelcome = true;
    } else {
      couponDiscount = couponOption;
      appliedCouponActive = true;
    }
  }

  const totalDiscount = welcomeDiscount + couponDiscount;

  return {
    welcomeDiscount,
    couponDiscount,
    totalDiscount,
    appliedWelcome,
    appliedCouponActive,
    finalTotal: Math.max(0, subtotal - totalDiscount)
  };
}
