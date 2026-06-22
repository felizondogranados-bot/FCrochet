import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHeart, FaRegHeart, FaShoppingCart, FaEye, FaStar, FaSearchPlus } from 'react-icons/fa';
import { useCart } from '../../hooks/useCart';
import { useFavorites } from '../../hooks/useFavorites';
import { formatCurrency } from '../../utils/formatCurrency';

/**
 * Tarjeta de producto premium con callback para Vista Rápida.
 */
export const ProductCard = ({ product, onQuickView }) => {
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();

  const isFav = isFavorite(product.id);

  const renderStars = (rating) => {
    return (
      <div className="flex items-center gap-1 text-[#FF8A3D] text-xs">
        {[...Array(5)].map((_, i) => (
          <FaStar key={i} className={i < rating ? "text-[#FF8A3D]" : "text-gray-200"} />
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-2xl overflow-hidden border border-[#FFE7F0] shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group relative h-full"
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.nuevo && (
          <span className="bg-[#FFE7F0] text-[#FF4F8B] text-[9px] font-sans font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-[#F7C6D8]">
            Nuevo
          </span>
        )}
        {product.destacado && (
          <span className="bg-[#FF8A3D] text-white text-[9px] font-sans font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Destacado
          </span>
        )}
        {product.personalizable && (
          <span className="bg-[#4A4A4A] text-white text-[9px] font-sans font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Personalizable
          </span>
        )}
      </div>

      {/* Botón de Favorito */}
      <button
        onClick={() => toggleFavorite(product.id)}
        className="absolute top-3 right-3 z-10 w-9 h-9 bg-white/95 hover:bg-white text-[#FF4F8B] rounded-full flex items-center justify-center shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer border border-[#FFE7F0]"
        aria-label="Agregar a favoritos"
      >
        {isFav ? <FaHeart className="w-5 h-5" /> : <FaRegHeart className="w-5 h-5 text-[#FF4F8B]" />}
      </button>

      {/* Imagen */}
      <div className="relative overflow-hidden aspect-square bg-[#FFFDFD] flex items-center justify-center">
        <img
          src={product.imagenPrincipal}
          alt={product.nombre}
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
          onError={(e) => {
            e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
          }}
        />

        {/* Acciones flotantes en Desktop */}
        <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
          <Link
            to={`/producto/${product.slug}`}
            className="w-10 h-10 bg-white text-[#4A4A4A] hover:bg-[#FFE7F0] hover:text-[#FF4F8B] rounded-full flex items-center justify-center shadow-md transition-all scale-90 group-hover:scale-100 duration-300"
            title="Ver Detalle"
          >
            <FaEye className="w-5 h-5" />
          </Link>
          
          {onQuickView && (
            <button
              onClick={() => onQuickView(product)}
              className="w-10 h-10 bg-white text-[#FF8A3D] hover:bg-[#FFE7F0] rounded-full flex items-center justify-center shadow-md transition-all scale-90 group-hover:scale-100 duration-300 cursor-pointer"
              title="Vista Rápida"
            >
              <FaSearchPlus className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={() => addToCart(product, 1)}
            className="w-10 h-10 bg-[#FF4F8B] text-white hover:bg-[#e53f76] rounded-full flex items-center justify-center shadow-md transition-all scale-90 group-hover:scale-100 duration-300 cursor-pointer"
            title="Agregar al Carrito"
          >
            <FaShoppingCart className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-4 flex flex-col flex-grow">
        <span className="text-[#6B6B6B] text-[10px] font-sans font-semibold uppercase tracking-widest mb-1">
          {product.categoria}
        </span>
        
        <Link to={`/producto/${product.slug}`} className="hover:text-[#FF4F8B] transition-colors">
          <h3 className="text-[#4A4A4A] text-base font-serif font-bold line-clamp-1 mb-1">
            {product.nombre}
          </h3>
        </Link>

        <div className="mb-2">
          {renderStars(product.rating)}
        </div>

        <p className="text-gray-400 text-xs line-clamp-2 mb-4 font-sans leading-relaxed">
          {product.descripcion}
        </p>

        {/* Footer Card */}
        <div className="mt-auto pt-3 border-t border-[#FFE7F0] flex items-center justify-between">
          <span className="text-[#FF4F8B] font-sans font-bold text-base">
            {formatCurrency(product.precio)}
          </span>

          <div className="flex md:hidden gap-1.5">
            {onQuickView && (
              <button
                onClick={() => onQuickView(product)}
                className="p-1.5 bg-gray-50 hover:bg-[#FFE7F0] text-gray-500 hover:text-[#FF4F8B] rounded-full transition-colors cursor-pointer"
                title="Vista Rápida"
              >
                <FaSearchPlus className="w-3.5 h-3.5" />
              </button>
            )}
            <Link
              to={`/producto/${product.slug}`}
              className="p-1.5 bg-gray-50 hover:bg-[#FFE7F0] text-gray-500 hover:text-[#FF4F8B] rounded-full transition-colors"
              title="Ver Detalle"
            >
              <FaEye className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={() => addToCart(product, 1)}
              className="p-1.5 bg-[#FFE7F0] hover:bg-[#F7C6D8] text-[#FF4F8B] rounded-full transition-colors cursor-pointer"
              title="Agregar al Carrito"
            >
              <FaShoppingCart className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="hidden md:inline text-[9px] text-gray-400 font-sans">
            Stock: {product.stock}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
