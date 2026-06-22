import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHeart, FaRegHeart, FaShoppingCart, FaChevronLeft, FaStar } from 'react-icons/fa';
import { productService } from '../services/productService';
import { useCart } from '../hooks/useCart';
import { useFavorites } from '../hooks/useFavorites';
import { Button } from '../components/ui/Button';
import { DetailSkeleton } from '../components/ui/Skeleton';
import { ErrorState } from '../components/ui/ErrorState';
import { ProductCard } from '../components/ui/ProductCard';
import { formatCurrency } from '../utils/formatCurrency';
import { motionVariants } from '../styles/theme';

/**
 * Vista detallada de un producto individual.
 */
export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleFavorite, isFavorite } = useFavorites();

  // Estados
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Carga asíncrona de datos y SEO dinámico
  useEffect(() => {
    setLoading(true);
    setQuantity(1); // Reiniciar cantidad
    
    productService.getProductBySlug(slug)
      .then((data) => {
        setProduct(data);
        setActiveImage(data.imagenPrincipal);
        setError(null);

        // SEO dinámico
        document.title = `${data.nombre} | Flowers Crochet`;
        let metaDesc = document.querySelector('meta[name="description"]');
        if (!metaDesc) {
          metaDesc = document.createElement('meta');
          metaDesc.setAttribute('name', 'description');
          document.head.appendChild(metaDesc);
        }
        metaDesc.setAttribute('content', data.descripcion.slice(0, 155));
        
        // Obtener productos relacionados
        return productService.getProductsByCategory(data.categoriaId);
      })
      .then((related) => {
        // Excluir el producto actual
        const filteredRelated = (related || [])
          .filter(p => p.slug !== slug)
          .slice(0, 4);
        setRelatedProducts(filteredRelated);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || "Error al cargar los detalles del producto");
        setLoading(false);
      });
  }, [slug]);

  const handleIncrement = () => {
    if (product.stock && quantity >= product.stock) return;
    setQuantity(prev => prev + 1);
  };

  const handleDecrement = () => {
    if (quantity <= 1) return;
    setQuantity(prev => prev - 1);
  };

  const handleAddToCart = () => {
    if (product.stock === 0) return;
    addToCart(product, quantity);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <DetailSkeleton />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <ErrorState
          title="Producto no encontrado"
          message={error || "El producto que buscas no existe o no se encuentra activo."}
          onRetry={() => {
            setLoading(true);
            setError(null);
            productService.getProductBySlug(slug)
              .then((data) => {
                setProduct(data);
                setActiveImage(data.imagenPrincipal);
                setLoading(false);
              })
              .catch(err => {
                setError(err.message || "Error al cargar el producto");
                setLoading(false);
              });
          }}
        />
      </div>
    );
  }

  const isFav = isFavorite(product.id);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
    >
      {/* Botón de Retorno */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-[#6B6B6B] hover:text-[#FF4F8B] font-sans font-semibold mb-8 transition-colors cursor-pointer"
      >
        <FaChevronLeft className="text-xs" />
        <span>Volver atrás</span>
      </button>

      {/* Grid del Producto */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20 bg-white border border-[#FFE7F0] p-6 md:p-10 rounded-3xl shadow-xs">
        
        {/* Columna Izquierda: Visor de Imágenes */}
        <div className="flex flex-col gap-4">
          <div className="aspect-square bg-[#FFFDFD] rounded-2xl overflow-hidden border border-[#FFE7F0] flex items-center justify-center relative">
            
            {/* Badges de Estado */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
              {product.nuevo && (
                <span className="bg-[#FFE7F0] text-[#FF4F8B] text-[10px] font-sans font-bold px-3 py-1.5 rounded-full uppercase border border-[#F7C6D8] tracking-wider">
                  Nuevo
                </span>
              )}
              {product.destacado && (
                <span className="bg-[#FF8A3D] text-white text-[10px] font-sans font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
                  Destacado
                </span>
              )}
            </div>

            <img
              src={activeImage}
              alt={product.nombre}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
              }}
            />
          </div>

          {/* Galería de Miniaturas */}
          {product.imagenes && product.imagenes.length > 1 && (
            <div className="flex gap-3 overflow-x-auto py-1">
              {product.imagenes.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(img)}
                  className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all bg-white shrink-0 cursor-pointer ${
                    activeImage === img ? "border-[#FF4F8B] scale-102" : "border-[#FFE7F0] opacity-70 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`Miniatura ${i + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Columna Derecha: Detalles del Producto */}
        <div className="flex flex-col justify-between">
          <div>
            <span className="text-[#6B6B6B] text-xs font-sans font-semibold uppercase tracking-widest mb-2 block">
              {product.categoria}
            </span>
            <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-3 leading-tight">
              {product.nombre}
            </h1>

            {/* Valoración */}
            <div className="flex items-center gap-2 mb-6">
              <div className="flex gap-1 text-[#FF8A3D]">
                {[...Array(5)].map((_, i) => (
                  <FaStar key={i} className={i < product.rating ? "text-[#FF8A3D]" : "text-gray-200"} />
                ))}
              </div>
              <span className="text-xs text-gray-500 font-sans">
                ({product.rating}.0 Calificación)
              </span>
            </div>

            {/* Precio */}
            <div className="mb-6">
              <span className="text-3xl font-sans font-bold text-[#FF4F8B]">
                {formatCurrency(product.precio)}
              </span>
            </div>

            <p className="text-gray-600 text-sm font-sans leading-relaxed mb-8 border-t border-b border-[#FFE7F0] py-6">
              {product.descripcion}
            </p>
          </div>

          <div>
            {/* Control de Cantidad y Botón de Favorito */}
            <div className="flex flex-col gap-2 mb-6">
              {/* Stock Indicator */}
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-sans font-bold uppercase tracking-wide text-[#4A4A4A]">Disponibilidad:</span>
                {product.stock > 5 ? (
                  <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 text-[10px] font-sans font-bold px-2 py-0.5 rounded-md uppercase">
                    Disponible
                  </span>
                ) : product.stock > 0 ? (
                  <span className="bg-amber-50 text-amber-600 border border-amber-100 text-[10px] font-sans font-bold px-2 py-0.5 rounded-md uppercase">
                    Últimas unidades
                  </span>
                ) : (
                  <span className="bg-red-50 text-red-600 border border-red-100 text-[10px] font-sans font-bold px-2 py-0.5 rounded-md uppercase">
                    Agotado
                  </span>
                )}
              </div>

              <div className="flex items-center gap-6">
                <span className="text-sm font-sans font-semibold text-[#4A4A4A]">Cantidad:</span>
                <div className={`flex items-center border border-[#F7C6D8] rounded-full overflow-hidden bg-[#FFE7F0]/20 h-11 shrink-0 ${product.stock === 0 ? "opacity-50 pointer-events-none" : ""}`}>
                  <button
                    onClick={handleDecrement}
                    disabled={product.stock === 0}
                    className="px-4 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer transition-colors"
                  >
                    -
                  </button>
                  <span className="px-4 font-sans font-bold text-[#4A4A4A] w-12 text-center">
                    {product.stock === 0 ? 0 : quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={product.stock === 0}
                    className="px-4 text-[#FF4F8B] hover:bg-[#FFE7F0] h-full font-bold select-none cursor-pointer transition-colors"
                  >
                    +
                  </button>
                </div>
                
                <span className="text-xs text-gray-400 font-sans">
                  {product.stock} unidades disponibles
                </span>
              </div>
            </div>

            {/* Botones de Acción Principal */}
            <div className="flex gap-4">
              <Button
                variant="primary"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-grow py-3.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FaShoppingCart />
                <span>{product.stock === 0 ? "Agotado" : "Agregar al Carrito"}</span>
              </Button>
              
              <button
                onClick={() => toggleFavorite(product.id)}
                className={`w-14 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                  isFav
                    ? "bg-[#FFE7F0] text-[#FF4F8B] border-[#F7C6D8]"
                    : "bg-white text-gray-400 border-gray-200 hover:bg-gray-50 hover:text-[#FF4F8B]"
                }`}
                title={isFav ? "Quitar de favoritos" : "Guardar en favoritos"}
              >
                {isFav ? <FaHeart className="w-6 h-6" /> : <FaRegHeart className="w-6 h-6" />}
              </button>
            </div>
            
            {product.personalizable && (
              <p className="text-xs text-gray-400 text-center mt-4 font-sans italic">
                * Este producto está elaborado a mano y permite variaciones de colores. Si deseas un diseño a medida, puedes utilizar la sección de "Diseña tu Pedido".
              </p>
            )}
          </div>

        </div>
      </div>

      {/* Productos Relacionados */}
      {relatedProducts.length > 0 && (
        <section>
          <div className="border-t border-[#FFE7F0] pt-12 mb-8">
            <h2 className="text-2xl md:text-3xl text-[#4A4A4A] font-serif font-semibold">
              Te podría interesar
            </h2>
            <p className="text-xs text-gray-500 font-sans mt-1">
              Otros detalles de la categoría {product.categoria} creados con la misma dedicación.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

    </motion.div>
  );
}
