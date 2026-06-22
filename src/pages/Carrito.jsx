import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaTrashAlt, FaShoppingBag, FaArrowLeft, FaCheck, FaTicketAlt } from 'react-icons/fa';
import { useCart } from '../hooks/useCart';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { formatCurrency } from '../utils/formatCurrency';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';

export default function Carrito() {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQuantity, clearCart, cartSubtotal, cartTotal } = useCart();
  const [couponCode, setCouponCode] = useState("");

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    toast.error("El cupón ingresado no es válido o ha expirado", {
      style: { fontFamily: 'Poppins, sans-serif' }
    });
  };

  const handleRemoveItem = (cartItemId, productName) => {
    const confirmDelete = window.confirm(`¿Estás seguro de que deseas eliminar "${productName}" de tu carrito de compras?`);
    if (confirmDelete) {
      removeFromCart(cartItemId);
    }
  };

  const handleClearCart = () => {
    const confirmClear = window.confirm("¿Estás seguro de que deseas vaciar por completo tu carrito de compras? Esta acción eliminará todos los artículos seleccionados.");
    if (confirmClear) {
      clearCart();
    }
  };

  const handleGoToCheckout = () => {
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={motionVariants.fadeIn}
        className="py-20"
      >
        <EmptyState
          title="Tu carrito está vacío"
          message="Aún no has seleccionado ningún detalle. Navega por el catálogo para encontrar el regalo ideal hecho a mano."
          buttonText="Ir a la Tienda"
          buttonLink="/catalogo"
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-10 text-center">
        Tu Carrito de Compras
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Listado de Artículos (Izquierda, 2 columnas) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex justify-between items-center border-b border-[#FFE7F0] pb-4">
            <span className="text-xs font-sans font-bold uppercase tracking-wider text-gray-400">
              Detalle de Productos ({cart.reduce((acc, i) => acc + i.quantity, 0)} artículos)
            </span>
            <button
              onClick={handleClearCart}
              className="text-xs font-sans font-semibold text-gray-400 hover:text-[#FF4F8B] transition-colors cursor-pointer border border-transparent hover:border-red-100 hover:bg-red-50/20 px-3 py-1 rounded-full"
            >
              Vaciar Carrito
            </button>
          </div>

          <div className="flex flex-col gap-4">
            {cart.map((item) => (
              <motion.div
                key={item.cartItemId}
                layout
                className="bg-white border border-[#FFE7F0] p-4 md:p-6 rounded-2xl shadow-xs flex flex-col sm:flex-row gap-6 items-center justify-between"
              >
                {/* Imagen del Producto */}
                <div className="w-24 h-24 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-[#FFE7F0] flex items-center justify-center">
                  <img
                    src={item.product.imagenPrincipal}
                    alt={item.product.nombre}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
                    }}
                  />
                </div>

                {/* Detalles e Información */}
                <div className="flex-grow text-center sm:text-left">
                  <Link to={`/producto/${item.product.slug}`} className="hover:text-[#FF4F8B] transition-colors">
                    <h3 className="text-base font-serif font-bold text-[#4A4A4A]">
                      {item.product.nombre}
                    </h3>
                  </Link>
                  <p className="text-xs text-gray-400 font-sans mb-2">
                    Categoría: {item.product.categoria}
                  </p>
                  
                  {/* Detalles de personalización si existen */}
                  {item.customDetails && (
                    <div className="bg-[#FFE7F0]/20 border border-[#FFE7F0] p-2.5 rounded-lg text-left mt-2 max-w-sm">
                      <p className="text-[10px] text-[#FF4F8B] font-bold uppercase tracking-wider mb-1">
                        Detalles a medida:
                      </p>
                      <ul className="text-[9px] font-sans text-gray-500 space-y-0.5">
                        <li>• Tamaño / Modelo: <strong>{item.customDetails.tamaño}</strong></li>
                        <li>• Color Base: <strong>{item.customDetails.colorPrincipal}</strong></li>
                        <li>• Color Detalles: <strong>{item.customDetails.colorSecundario}</strong></li>
                        {item.customDetails.dedicatoria && (
                          <li className="italic">• Dedicatoria: "{item.customDetails.dedicatoria}"</li>
                        )}
                        {item.customDetails.extras && item.customDetails.extras.length > 0 && (
                          <li>• Extras: {item.customDetails.extras.join(', ')}</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Controles de Cantidad y Totales */}
                <div className="flex flex-col sm:flex-row items-center gap-6 shrink-0 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-4 sm:pt-0">
                  
                  {/* Selector +/- */}
                  <div className="flex items-center border border-[#F7C6D8] rounded-full overflow-hidden bg-[#FFE7F0]/10 h-9">
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                      className="px-3 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 font-sans font-bold text-[#4A4A4A] w-8 text-center text-sm">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                      className="px-3 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal del elemento */}
                  <div className="text-center sm:text-right font-sans min-w-[100px]">
                    <p className="text-xs text-gray-400">Subtotal</p>
                    <p className="font-bold text-[#FF4F8B] text-base">
                      {formatCurrency(item.priceUnit * item.quantity)}
                    </p>
                  </div>

                  {/* Eliminar con advertencia */}
                  <button
                    onClick={() => handleRemoveItem(item.cartItemId, item.product.nombre)}
                    className="text-gray-300 hover:text-red-500 transition-colors p-2 cursor-pointer"
                    title="Eliminar artículo"
                  >
                    <FaTrashAlt />
                  </button>

                </div>

              </motion.div>
            ))}
          </div>

          <Link to="/catalogo" className="flex items-center gap-2 text-sm text-[#6B6B6B] hover:text-[#FF4F8B] font-sans font-bold mt-4">
            <FaArrowLeft className="text-xs" />
            <span>Seguir comprando</span>
          </Link>
        </div>

        {/* Resumen de Compra (Derecha, 1 columna) */}
        <div>
          <div className="bg-white border border-[#FFE7F0] p-6 md:p-8 rounded-3xl shadow-sm sticky top-24">
            <h2 className="font-serif font-bold text-xl text-[#4A4A4A] mb-6 border-b border-[#FFE7F0] pb-2">
              Resumen de Compra
            </h2>

            {/* Código Promocional */}
            <div className="mb-6">
              <label className="block text-[10px] font-sans font-bold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                <FaTicketAlt />
                <span>¿Tienes un código promocional?</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Escribe tu código"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-grow px-3 py-2 rounded-lg border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-xs font-sans"
                />
                <button
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 bg-gray-100 hover:bg-[#FFE7F0] text-gray-600 hover:text-[#FF4F8B] rounded-lg text-xs font-sans font-semibold transition-colors cursor-pointer"
                >
                  Aplicar
                </button>
              </div>
            </div>

            <div className="space-y-4 font-sans text-sm mb-6 border-t border-[#FFE7F0]/40 pt-4">
              <div className="flex justify-between text-[#6B6B6B]">
                <span>Subtotal</span>
                <span className="font-semibold">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#6B6B6B]">
                <span>Descuento</span>
                <span className="font-semibold">{formatCurrency(0)}</span>
              </div>
              <div className="flex justify-between text-[#6B6B6B] border-b border-[#FFE7F0] pb-4">
                <span>Costo de envío</span>
                <span className="text-xs text-gray-400">Por coordinar en checkout</span>
              </div>
              
              <div className="flex justify-between text-base font-bold text-[#4A4A4A] pt-2">
                <span>Total estimado</span>
                <span className="text-[#FF4F8B] text-xl">{formatCurrency(cartTotal)}</span>
              </div>
            </div>

            {/* Estimación de entrega */}
            <div className="bg-[#FFE7F0]/30 border border-[#F7C6D8] rounded-2xl p-4 mb-6 text-xs text-[#6B6B6B] leading-relaxed">
              <p className="flex items-center gap-2 font-bold text-[#FF4F8B] mb-1.5 uppercase tracking-wide">
                <FaCheck />
                <span>Estimación de Entrega</span>
              </p>
              Todos nuestros detalles son tejidos artesanalmente a mano. La entrega aproximada es de <strong>3 a 5 días hábiles</strong> para pedidos estándar y de <strong>5 a 10 días hábiles</strong> para pedidos personalizados.
            </div>

            {/* Botón de checkout */}
            <Button
              variant="primary"
              onClick={handleGoToCheckout}
              className="w-full py-3.5 text-sm uppercase tracking-wider font-bold"
            >
              <FaShoppingBag />
              <span>Proceder al Pago</span>
            </Button>
          </div>
        </div>

      </div>

    </motion.div>
  );
}
