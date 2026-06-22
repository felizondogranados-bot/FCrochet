import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaHeart, FaShoppingCart, FaTrashAlt, FaExchangeAlt, FaArrowLeft } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useFavorites } from '../hooks/useFavorites';
import { useCart } from '../hooks/useCart';
import { productService } from '../services/productService';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { LoadingState } from '../components/ui/LoadingState';
import { formatCurrency } from '../utils/formatCurrency';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';

export default function Favoritos() {
  const { favorites, toggleFavorite } = useFavorites();
  const { addToCart } = useCart();

  // Estados de datos
  const [favoriteProducts, setFavoriteProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Cargar los productos favoritos a partir de sus IDs
  useEffect(() => {
    setLoading(true);
    productService.getProducts({ limit: 100 })
      .then((res) => {
        // Filtrar productos que coincidan con la lista de favoritos
        const filtered = (res.products || []).filter(p => favorites.includes(p.id));
        setFavoriteProducts(filtered);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [favorites]);

  // Mover todos los favoritos al carrito
  const handleMoveAllToCart = () => {
    if (favoriteProducts.length === 0) return;
    
    favoriteProducts.forEach((prod) => {
      addToCart(prod, 1);
    });

    toast.success("¡Todos tus favoritos han sido movidos al carrito!", {
      style: {
        background: '#FFE7F0',
        color: '#FF4F8B',
        fontFamily: 'Poppins, sans-serif',
      }
    });
  };

  // Vaciar todos los favoritos con confirmación
  const handleClearAll = () => {
    if (favorites.length === 0) return;
    
    const confirmClear = window.confirm("¿Estás seguro de que deseas vaciar toda tu lista de favoritos? Esta acción no se puede deshacer.");
    
    if (confirmClear) {
      // Eliminar uno por uno para limpiar el estado del contexto
      favorites.forEach((id) => {
        toggleFavorite(id);
      });
      toast.success("Lista de favoritos vaciada correctamente");
    }
  };

  if (loading) {
    return <LoadingState message="Cargando tus favoritos..." />;
  }

  if (favorites.length === 0) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={motionVariants.fadeIn}
        className="py-20"
      >
        <EmptyState
          title="Tu lista de favoritos está vacía"
          message="Guarda los detalles y flores tejidas que más te llamen la atención pulsando el corazón en el catálogo para tenerlos a mano cuando quieras hacer un pedido."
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
      {/* Cabecera */}
      <div className="text-center mb-12">
        <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-2">
          Mis Favoritos
        </h1>
        <p className="text-sm text-[#6B6B6B] font-sans">
          Administra y guarda los detalles que más te encantan de nuestra boutique.
        </p>
      </div>

      {/* Controles del Listado */}
      <div className="bg-white border border-[#FFE7F0] p-4 rounded-2xl shadow-xs mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <span className="text-xs font-sans font-bold uppercase tracking-wider text-gray-400">
          Elementos Guardados ({favoriteProducts.length})
        </span>

        <div className="flex gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={handleClearAll}
            className="text-xs font-sans font-semibold text-gray-400 hover:text-red-500 transition-colors py-2 px-3 border border-transparent hover:border-red-100 hover:bg-red-50/50 rounded-full cursor-pointer"
          >
            Vaciar Favoritos
          </button>
          
          <Button
            variant="secondary"
            onClick={handleMoveAllToCart}
            className="text-xs py-2 px-4 flex items-center gap-2"
          >
            <FaExchangeAlt />
            <span>Mover Todo al Carrito</span>
          </Button>
        </div>
      </div>

      {/* Cuadrícula de Favoritos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        {favoriteProducts.map((product) => (
          <div key={product.id} className="relative group">
            {/* Tarjeta de producto estándar */}
            <div className="bg-white rounded-2xl overflow-hidden border border-[#FFE7F0] shadow-xs hover:shadow-md transition-all duration-300 flex flex-col relative h-full">
              
              {/* Botón de Remover Favorito */}
              <button
                onClick={() => toggleFavorite(product.id)}
                className="absolute top-3 right-3 z-10 w-9 h-9 bg-white text-[#FF4F8B] rounded-full flex items-center justify-center shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer border border-[#FFE7F0]"
                title="Quitar de favoritos"
              >
                <FaTrashAlt className="w-4 h-4 text-[#FF4F8B] hover:text-red-500" />
              </button>

              {/* Imagen del Producto */}
              <div className="relative overflow-hidden aspect-square bg-[#FFFDFD] flex items-center justify-center">
                <img
                  src={product.imagenPrincipal}
                  alt={product.nombre}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
                  }}
                />
              </div>

              {/* Cuerpo de la Tarjeta */}
              <div className="p-4 flex flex-col flex-grow">
                <span className="text-[#6B6B6B] text-[10px] uppercase tracking-widest font-sans font-semibold mb-1">
                  {product.categoria}
                </span>
                <Link to={`/producto/${product.slug}`} className="hover:text-[#FF4F8B] transition-colors">
                  <h3 className="text-base font-serif font-bold text-[#4A4A4A] line-clamp-1 mb-2">
                    {product.nombre}
                  </h3>
                </Link>
                <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed mb-4">
                  {product.descripcion}
                </p>

                {/* Footer Tarjeta */}
                <div className="mt-auto pt-3 border-t border-[#FFE7F0] flex items-center justify-between">
                  <span className="text-[#FF4F8B] font-sans font-bold text-base">
                    {formatCurrency(product.precio)}
                  </span>
                  
                  <Button
                    variant="primary"
                    onClick={() => addToCart(product, 1)}
                    className="p-2 rounded-full text-xs"
                    title="Agregar al Carrito"
                  >
                    <FaShoppingCart className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

      {/* Seguir Comprando */}
      <Link to="/catalogo" className="flex items-center gap-2 text-sm text-[#6B6B6B] hover:text-[#FF4F8B] font-sans font-bold">
        <FaArrowLeft className="text-xs" />
        <span>Volver a la tienda</span>
      </Link>

    </motion.div>
  );
}
