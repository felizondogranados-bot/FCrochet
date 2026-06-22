import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaTimes, FaShoppingCart, FaStar } from 'react-icons/fa';
import { useCart } from '../../hooks/useCart';
import { Button } from './Button';
import { formatCurrency } from '../../utils/formatCurrency';

/**
 * Modal flotante de Vista Rápida. Permite previsualizar detalles e ingresar compras rápidas.
 */
export const QuickViewModal = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const handleIncrement = () => {
    if (product.stock && quantity >= product.stock) return;
    setQuantity(prev => prev + 1);
  };

  const handleDecrement = () => {
    if (quantity <= 1) return;
    setQuantity(prev => prev - 1);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          
          {/* Fondo desenfocado y translúcido */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs cursor-pointer"
          />

          {/* Caja del Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25 }}
            className="bg-white w-full max-w-3xl rounded-3xl overflow-hidden border border-[#FFE7F0] shadow-2xl relative z-10 flex flex-col md:flex-row max-h-[90vh] md:max-h-none overflow-y-auto md:overflow-y-visible"
          >
            
            {/* Botón de Cierre */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-8 h-8 bg-white border border-[#FFE7F0] hover:bg-[#FFE7F0] text-gray-400 hover:text-[#FF4F8B] rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xs"
              aria-label="Cerrar modal"
            >
              <FaTimes className="text-xs" />
            </button>

            {/* Columna Izquierda: Imagen */}
            <div className="w-full md:w-1/2 aspect-square md:aspect-auto md:min-h-[400px] bg-gray-50 flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-[#FFE7F0] relative">
              
              {/* Badges */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-1">
                {product.nuevo && (
                  <span className="bg-[#FFE7F0] text-[#FF4F8B] text-[8px] font-sans font-bold px-2 py-1 rounded-full uppercase border border-[#F7C6D8] tracking-wider">
                    Nuevo
                  </span>
                )}
                {product.destacado && (
                  <span className="bg-[#FF8A3D] text-white text-[8px] font-sans font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                    Destacado
                  </span>
                )}
              </div>

              <img
                src={product.imagenPrincipal}
                alt={product.nombre}
                className="w-full h-full object-cover rounded-xl"
                onError={(e) => {
                  e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
                }}
              />
            </div>

            {/* Columna Derecha: Detalles */}
            <div className="w-full md:w-1/2 p-6 md:p-8 flex flex-col justify-between">
              
              <div>
                <span className="text-[#6B6B6B] text-[10px] uppercase font-sans font-bold tracking-widest mb-1.5 block">
                  {product.categoria}
                </span>
                <h3 className="text-2xl font-serif font-bold text-[#4A4A4A] mb-2 leading-tight">
                  {product.nombre}
                </h3>

                {/* Valoración */}
                <div className="flex items-center gap-1.5 text-xs text-[#FF8A3D] mb-4">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <FaStar key={i} className={i < product.rating ? "text-[#FF8A3D]" : "text-gray-200"} />
                    ))}
                  </div>
                  <span className="text-gray-400 font-sans">({product.rating}.0)</span>
                </div>

                {/* Precio */}
                <div className="mb-4">
                  <span className="text-2xl font-sans font-bold text-[#FF4F8B]">
                    {formatCurrency(product.precio)}
                  </span>
                </div>

                <p className="text-gray-500 text-xs font-sans leading-relaxed mb-6">
                  {product.descripcion}
                </p>
              </div>

              <div>
                {/* Controles de Cantidad */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-xs font-sans font-bold text-[#4A4A4A] uppercase tracking-wide">Cantidad:</span>
                  <div className="flex items-center border border-[#F7C6D8] rounded-full overflow-hidden bg-[#FFE7F0]/15 h-8">
                    <button
                      onClick={handleDecrement}
                      className="px-3 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer"
                    >
                      -
                    </button>
                    <span className="px-3 font-sans font-bold text-[#4A4A4A] w-6 text-center text-xs">
                      {quantity}
                    </span>
                    <button
                      onClick={handleIncrement}
                      className="px-3 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-[10px] text-gray-400 font-sans">
                    {product.stock} unidades en stock
                  </span>
                </div>

                {/* Agregar al Carrito */}
                <Button
                  variant="primary"
                  onClick={handleAddToCart}
                  className="w-full py-2.5 text-sm"
                >
                  <FaShoppingCart />
                  <span>Agregar al Carrito</span>
                </Button>
              </div>

            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
export default QuickViewModal;
