import { appConfig } from '../config/appConfig';
import { formatCurrency } from '../utils/formatCurrency';

/**
 * Servicio centralizado para formatear y enviar mensajes de pedidos por WhatsApp.
 */
export const whatsappService = {
  /**
   * Genera el texto del mensaje para los productos del carrito.
   * @param {Array} cartItems - Lista de artículos en el carrito
   * @param {number} total - Costo total del pedido
   * @returns {string} Mensaje formateado para WhatsApp
   */
  generarMensajePedido: (cartItems, total) => {
    let msg = `🌸 *¡Hola Flowers Crochet!* 🌸\n\n`;
    msg += `Me gustaría realizar el siguiente pedido desde el sitio web:\n\n`;
    msg += `------------------------------------------\n`;

    cartItems.forEach((item, index) => {
      const isCustom = !!item.customDetails;
      msg += `*${index + 1}. ${item.product.nombre}* (Cant: ${item.quantity})\n`;
      msg += `   - Precio unitario: ${formatCurrency(item.priceUnit)}\n`;
      
      if (isCustom && item.customDetails) {
        msg += `   - Tipo: _${item.customDetails.tipoProducto}_\n`;
        msg += `   - Color Base: _${item.customDetails.colorBase}_\n`;
        msg += `   - Color Detalles: _${item.customDetails.colorDetalles}_\n`;
        if (item.customDetails.dedicatoria) {
          msg += `   - Dedicatoria: "${item.customDetails.dedicatoria}"\n`;
        }
        if (item.customDetails.extras && item.customDetails.extras.length > 0) {
          msg += `   - Extras: _${item.customDetails.extras.join(', ')}_\n`;
        }
      }
      
      msg += `   - Subtotal: ${formatCurrency(item.priceUnit * item.quantity)}\n\n`;
    });

    msg += `------------------------------------------\n`;
    msg += `✨ *Total del Pedido:* ${formatCurrency(total)}\n\n`;
    msg += `Por favor, confírmenme disponibilidad para coordinar el pago y envío. ¡Muchas gracias!`;

    return msg;
  },

  /**
   * Genera el mensaje de WhatsApp para el asistente paso a paso "Diseña tu Pedido".
   * @param {Object} details - Detalles recopilados en el formulario
   * @returns {string} Mensaje formateado
   */
  generarMensajePersonalizado: (details) => {
    let msg = `🌸 *¡Hola Flowers Crochet!* 🌸\n\n`;
    msg += `He diseñado un pedido personalizado desde el asistente y me gustaría cotizarlo:\n\n`;
    msg += `------------------------------------------\n`;
    msg += `📌 *Producto Base:* ${details.tipoProducto}\n`;
    msg += `🎨 *Color Principal / Base:* ${details.colorBase}\n`;
    msg += `✨ *Color de Detalles:* ${details.colorDetalles}\n`;
    
    if (details.dedicatoria) {
      msg += `📝 *Nota/Dedicatoria:* "${details.dedicatoria}"\n`;
    }
    
    if (details.extras && details.extras.length > 0) {
      msg += `🌿 *Extras agregados:* ${details.extras.join(', ')}\n`;
    }
    
    msg += `📦 *Cantidad:* ${details.cantidad}\n`;
    msg += `------------------------------------------\n`;
    msg += `💰 *Precio estimado:* ${formatCurrency(details.precioTotal)}\n\n`;
    msg += `Quedo a la espera de su confirmación de colores y tiempo de entrega. ¡Gracias!`;

    return msg;
  },

  /**
   * Abre WhatsApp en una nueva pestaña con el mensaje indicado.
   * @param {string} mensaje - El texto formateado a enviar
   */
  abrirWhatsApp: (mensaje) => {
    // Limpiamos caracteres no numéricos del número de config para estar seguros
    const cleanedPhone = appConfig.whatsapp.replace(/[^0-9+]/g, '');
    const encodedText = encodeURIComponent(mensaje);
    const url = `https://wa.me/${cleanedPhone}?text=${encodedText}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};
