import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaThLarge, FaList, FaFilter, FaHeart, FaShoppingCart } from 'react-icons/fa';
import { useProducts } from '../hooks/useProducts';
import { useCategories } from '../hooks/useCategories';
import { useFavorites } from '../hooks/useFavorites';
import { useCart } from '../hooks/useCart';
import { ProductCard } from '../components/ui/ProductCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { CatalogSkeleton } from '../components/ui/Skeleton';
import { QuickViewModal } from '../components/ui/QuickViewModal';
import { formatCurrency } from '../utils/formatCurrency';
import { productService } from '../services/productService';

export default function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToCart } = useCart();

  // Estados de filtros y vistas
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [maxPriceLimit, setMaxPriceLimit] = useState(25000);
  const [priceRange, setPriceRange] = useState(null);
  const [debouncedPriceRange, setDebouncedPriceRange] = useState(null);
  const [sortBy, setSortBy] = useState("populares");
  const [viewMode, setViewMode] = useState("grid");
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [page, setPage] = useState(1);
  const limit = 12;

  // Nuevos filtros combinables
  const [filterFeatured, setFilterFeatured] = useState(false);
  const [filterCustom, setFilterCustom] = useState(false);
  const [filterNew, setFilterNew] = useState(false);

  // Estados de QuickView Modal
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Carga de categorías y productos desde Supabase
  const { categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const { products, total, loading: productsLoading, error: productsError, refetch: refetchProducts } = useProducts({
    page: showOnlyFavorites ? 1 : page,
    limit: showOnlyFavorites ? 100 : limit,
    categoryId: selectedCategory,
    filterFeatured,
    filterNew,
    filterCustom,
    searchTerm: debouncedSearchTerm,
    maxPrice: debouncedPriceRange,
    sortBy
  });

  const loading = productsLoading || categoriesLoading;
  const error = productsError || categoriesError;

  // Cargar precio máximo dinámico al montar la página
  useEffect(() => {
    const loadMaxPrice = async () => {
      try {
        const maxPrice = await productService.getMaxPrice();
        setMaxPriceLimit(maxPrice);
        setPriceRange(maxPrice);
        setDebouncedPriceRange(maxPrice);
      } catch (err) {
        console.error("Error cargando precio máximo:", err);
      }
    };
    loadMaxPrice();
  }, []);

  // Debounce para buscador de texto
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  // Debounce para rango de precio
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedPriceRange(priceRange);
    }, 300);
    return () => clearTimeout(handler);
  }, [priceRange]);

  // Resetear a página 1 cuando cambia algún filtro
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, filterFeatured, filterNew, filterCustom, sortBy, debouncedSearchTerm, debouncedPriceRange, showOnlyFavorites]);

  // Leer params de la URL al cargar
  useEffect(() => {
    const categoryParam = searchParams.get('categoria');
    const favoritesParam = searchParams.get('favoritos');

    if (categoryParam && categories.length > 0) {
      const matchedCat = categories.find(c => c.nombre.toLowerCase() === categoryParam.toLowerCase());
      if (matchedCat) {
        setSelectedCategory(matchedCat.nombre);
      }
    }
    
    if (favoritesParam === 'true') {
      setShowOnlyFavorites(true);
    } else {
      setShowOnlyFavorites(false);
    }
  }, [searchParams, categories]);

  const updateUrlParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value && value !== "Todas" && value !== "false") {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleOpenQuickView = (prod) => {
    setQuickViewProduct(prod);
    setIsQuickViewOpen(true);
  };

  const handleCloseQuickView = () => {
    setIsQuickViewOpen(false);
    setQuickViewProduct(null);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    updateUrlParam('categoria', cat);
  };

  const handleFavoritesToggle = () => {
    const val = !showOnlyFavorites;
    setShowOnlyFavorites(val);
    updateUrlParam('favoritos', val ? 'true' : 'false');
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedCategory("Todas");
    setPriceRange(maxPriceLimit);
    setSortBy("populares");
    setShowOnlyFavorites(false);
    setFilterFeatured(false);
    setFilterCustom(false);
    setFilterNew(false);
    setSearchParams({});
    setPage(1);
  };

  // Filtrar locales favoritos sobre la consulta de la BD
  const displayProducts = showOnlyFavorites
    ? products.filter(p => isFavorite(p.id))
    : products;

  const filteredProducts = displayProducts;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Cabecera del catálogo */}
      <div className="mb-10 text-center relative overflow-hidden bg-[#FFE7F0]/30 py-10 rounded-3xl border border-[#FFE7F0] px-4 animate-fade-in">
        <div className="absolute top-1/2 right-10 -translate-y-1/2 w-20 h-20 opacity-10 pointer-events-none">
          <img src="/images/flor-rosa-claro.png" alt="Decoración" className="w-full h-full object-contain" />
        </div>
        
        <h1 className="text-4xl md:text-5xl text-[#4A4A4A] font-serif font-bold mb-2">
          {showOnlyFavorites ? "Mis Favoritos" : "Nuestra Boutique"}
        </h1>
        <p className="text-[#6B6B6B] text-sm max-w-xl mx-auto font-sans leading-relaxed">
          {showOnlyFavorites 
            ? "Tus detalles favoritos guardados para cuando estés listo para hacer tu pedido."
            : "Explora nuestra selección de ramos, amigurumis y complementos tejidos con pasión y dedicación."}
        </p>
      </div>

      {/* Barra de Filtros Rápidos */}
      <div className="bg-white border border-[#FFE7F0] p-4 rounded-2xl shadow-sm mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Buscador */}
        <div className="relative w-full md:max-w-sm">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="text"
            placeholder="Buscar por nombre, descripción..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-gray-200 focus:border-[#FF4F8B] focus:ring-1 focus:ring-[#FF4F8B] focus:outline-none text-sm text-[#4A4A4A] font-sans transition-all"
          />
        </div>

        {/* Acciones e Indicadores */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
          
          {/* Toggle de Favoritos */}
          <button
            onClick={handleFavoritesToggle}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-sans font-semibold border transition-all cursor-pointer ${
              showOnlyFavorites
                ? "bg-[#FFE7F0] text-[#FF4F8B] border-[#F7C6D8]"
                : "bg-white text-[#4A4A4A] border-gray-200 hover:bg-[#FFE7F0]/20"
            }`}
          >
            <FaHeart className={showOnlyFavorites ? "text-[#FF4F8B]" : "text-gray-400"} />
            <span>Ver Favoritos</span>
          </button>

          {/* Botón de Filtros en Móvil */}
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="md:hidden flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-sans font-semibold border border-gray-200 bg-white text-[#4A4A4A] cursor-pointer"
          >
            <FaFilter className="text-gray-400" />
            <span>Filtros</span>
          </button>

          {/* Ordenar por */}
          <div className="flex items-center gap-2 text-xs font-sans text-[#4A4A4A]">
            <span className="hidden sm:inline">Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="py-2.5 pl-3 pr-8 rounded-full border border-gray-200 bg-white focus:border-[#FF4F8B] focus:outline-none text-xs font-semibold cursor-pointer"
            >
              <option value="populares">Más Populares</option>
              <option value="recientes">Más Recientes</option>
              <option value="precio_asc">Precio: Menor a Mayor</option>
              <option value="precio_desc">Precio: Mayor a Menor</option>
            </select>
          </div>

          {/* Toggles de Vistas Grid/Lista */}
          <div className="hidden sm:flex border border-gray-200 rounded-full p-0.5 bg-gray-50 shrink-0">
            <button
              onClick={() => setViewMode("grid")}
              className={`p-2 rounded-full cursor-pointer transition-all ${
                viewMode === "grid" ? "bg-white text-[#FF4F8B] shadow-xs" : "text-gray-400 hover:text-[#4A4A4A]"
              }`}
              title="Vista de Cuadrícula"
            >
              <FaThLarge className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-full cursor-pointer transition-all ${
                viewMode === "list" ? "bg-white text-[#FF4F8B] shadow-xs" : "text-gray-400 hover:text-[#4A4A4A]"
              }`}
              title="Vista de Lista"
            >
              <FaList className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Contenido Principal */}
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Barra de Filtros Lateral (Desktop) */}
        <aside className="hidden md:block w-64 shrink-0 bg-white border border-[#FFE7F0] p-6 rounded-2xl shadow-sm h-fit">
          <h2 className="font-serif font-bold text-xl text-[#4A4A4A] mb-6 border-b border-[#FFE7F0] pb-2">
            Filtros
          </h2>

          {/* Filtro por Categorías */}
          <div className="mb-6">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-400 mb-3">
              Categoría
            </h3>
            <div className="flex flex-col gap-2">
              {["Todas", ...categories.map(c => c.nombre)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`text-left text-sm py-1.5 px-3 rounded-lg font-sans font-medium transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-[#FFE7F0] text-[#FF4F8B] font-semibold"
                      : "text-[#6B6B6B] hover:text-[#FF4F8B] hover:bg-gray-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Filtro por Rango de Precios */}
          <div className="mb-6 border-t border-[#FFE7F0]/40 pt-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-400">
                Precio Máximo
              </h3>
              <span className="text-[#FF4F8B] text-xs font-semibold font-sans">
                {formatCurrency(priceRange ?? maxPriceLimit)}
              </span>
            </div>
            <input
              type="range"
              min="2000"
              max={maxPriceLimit}
              step="500"
              value={priceRange ?? maxPriceLimit}
              onChange={(e) => setPriceRange(parseInt(e.target.value))}
              className="w-full accent-[#FF4F8B] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-sans">
              <span>{formatCurrency(2000)}</span>
              <span>{formatCurrency(maxPriceLimit)}</span>
            </div>
          </div>

          {/* Filtros Combinables Adicionales */}
          <div className="mb-6 border-t border-[#FFE7F0]/40 pt-4 space-y-3 font-sans">
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-400 mb-2">
              Atributos
            </h3>
            
            <label className="flex items-center gap-2.5 text-xs text-[#6B6B6B] cursor-pointer hover:text-[#FF4F8B] select-none">
              <input
                type="checkbox"
                checked={filterNew}
                onChange={(e) => setFilterNew(e.target.checked)}
                className="accent-[#FF4F8B]"
              />
              <span>Nuevos Lanzamientos</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-[#6B6B6B] cursor-pointer hover:text-[#FF4F8B] select-none">
              <input
                type="checkbox"
                checked={filterFeatured}
                onChange={(e) => setFilterFeatured(e.target.checked)}
                className="accent-[#FF4F8B]"
              />
              <span>Destacados de la Semana</span>
            </label>

            <label className="flex items-center gap-2.5 text-xs text-[#6B6B6B] cursor-pointer hover:text-[#FF4F8B] select-none">
              <input
                type="checkbox"
                checked={filterCustom}
                onChange={(e) => setFilterCustom(e.target.checked)}
                className="accent-[#FF4F8B]"
              />
              <span>Permite Personalización</span>
            </label>
          </div>

          {/* Botón de Limpiar Filtros */}
          <Button variant="secondary" onClick={clearFilters} className="w-full text-xs py-2">
            Limpiar Filtros
          </Button>
        </aside>

        {/* Filtros Colapsables en Móvil */}
        <AnimatePresence>
          {showMobileFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden w-full bg-white border border-[#FFE7F0] p-6 rounded-2xl shadow-sm mb-6"
            >
              <div className="flex flex-col gap-6">
                <div>
                  <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-400 mb-3">
                    Categorías
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {["Todas", ...categories.map(c => c.nombre)].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => handleCategoryChange(cat)}
                        className={`text-xs py-1.5 px-3 rounded-full font-sans font-semibold border transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? "bg-[#FFE7F0] text-[#FF4F8B] border-[#F7C6D8]"
                            : "bg-white text-[#6B6B6B] border-gray-200"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-400">
                      Precio Máximo
                    </h3>
                    <span className="text-[#FF4F8B] text-xs font-semibold font-sans">
                      {formatCurrency(priceRange ?? maxPriceLimit)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="2000"
                    max={maxPriceLimit}
                    step="500"
                    value={priceRange ?? maxPriceLimit}
                    onChange={(e) => setPriceRange(parseInt(e.target.value))}
                    className="w-full accent-[#FF4F8B]"
                  />
                </div>

                {/* Filtros Adicionales en Móvil */}
                <div className="space-y-3 pt-2 border-t border-[#FFE7F0]/40 font-sans">
                  <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-gray-400 mb-2">
                    Atributos
                  </h3>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center gap-2.5 text-xs text-[#6B6B6B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filterNew}
                        onChange={(e) => setFilterNew(e.target.checked)}
                        className="accent-[#FF4F8B]"
                      />
                      <span>Nuevos Lanzamientos</span>
                    </label>

                    <label className="flex items-center gap-2.5 text-xs text-[#6B6B6B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filterFeatured}
                        onChange={(e) => setFilterFeatured(e.target.checked)}
                        className="accent-[#FF4F8B]"
                      />
                      <span>Destacados de la Semana</span>
                    </label>

                    <label className="flex items-center gap-2.5 text-xs text-[#6B6B6B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filterCustom}
                        onChange={(e) => setFilterCustom(e.target.checked)}
                        className="accent-[#FF4F8B]"
                      />
                      <span>Permite Personalización</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-4">
                  <Button variant="secondary" onClick={clearFilters} className="flex-1 text-xs py-2">
                    Limpiar
                  </Button>
                  <Button variant="primary" onClick={() => setShowMobileFilters(false)} className="flex-1 text-xs py-2">
                    Aplicar
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Listado de Productos */}
        <div className="flex-grow">
          {loading ? (
            <CatalogSkeleton count={6} />
          ) : error ? (
            <ErrorState 
              title="Error al cargar catálogo" 
              message={error}
              onRetry={() => {
                refetchProducts();
                refetchCategories();
              }}
            />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              title={showOnlyFavorites ? "No tienes favoritos guardados" : "No encontramos productos"}
              message={
                showOnlyFavorites 
                  ? "Explora el catálogo y pulsa el corazón en los productos que más te gusten."
                  : "Intenta modificar el buscador, cambiar la categoría o subir el rango de precios."
              }
              buttonText={showOnlyFavorites ? "Ver Catálogo" : "Limpiar Filtros"}
              buttonLink={showOnlyFavorites ? "/catalogo" : null}
              onClick={showOnlyFavorites ? null : clearFilters}
            />
          ) : viewMode === "grid" ? (
            /* VISTA DE CUADRÍCULA */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onQuickView={handleOpenQuickView} 
                />
              ))}
            </div>
          ) : (
            /* VISTA DE LISTA */
            <div className="flex flex-col gap-6">
              {filteredProducts.map((product) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={product.id}
                  className="bg-white border border-[#FFE7F0] rounded-2xl overflow-hidden shadow-xs flex flex-col sm:flex-row p-4 gap-6 group hover:shadow-md transition-shadow duration-300"
                >
                  <div className="w-full sm:w-48 aspect-square shrink-0 rounded-xl overflow-hidden bg-gray-50 relative">
                    <img
                      src={product.imagenPrincipal}
                      alt={product.nombre}
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
                      }}
                    />
                    
                    <button
                      onClick={() => toggleFavorite(product.id)}
                      className="absolute top-2 right-2 w-8 h-8 bg-white hover:bg-gray-50 text-[#FF4F8B] rounded-full flex items-center justify-center shadow-xs cursor-pointer border border-gray-100"
                    >
                      {isFavorite(product.id) ? <FaHeart /> : <FaHeart className="opacity-30 text-gray-400" />}
                    </button>
                  </div>

                  <div className="flex-grow flex flex-col justify-between py-2">
                    <div>
                      <span className="text-[#6B6B6B] text-[10px] tracking-widest uppercase font-sans font-semibold mb-1 block">
                        {product.categoria}
                      </span>
                      <h3 className="text-xl font-serif font-bold text-[#4A4A4A] mb-2">
                        {product.nombre}
                      </h3>
                      <p className="text-gray-500 text-sm font-sans mb-4 leading-relaxed line-clamp-3">
                        {product.descripcion}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 mt-auto border-t border-[#FFE7F0] pt-4">
                      <span className="text-[#FF4F8B] font-sans font-bold text-xl">
                        {formatCurrency(product.precio)}
                      </span>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          className="px-4 py-2 text-xs"
                          onClick={() => handleOpenQuickView(product)}
                        >
                          Vista Rápida
                        </Button>
                        <Link to={`/producto/${product.slug}`}>
                          <Button variant="secondary" className="px-4 py-2 text-xs">
                            Ver Detalle
                          </Button>
                        </Link>
                        <Button 
                          variant="primary" 
                          className="px-4 py-2 text-xs"
                          onClick={() => addToCart(product, 1)}
                        >
                          <FaShoppingCart />
                          <span>Agregar</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Paginación */}
          {!loading && !error && !showOnlyFavorites && Math.ceil(total / limit) > 1 && (
            <div className="flex justify-center items-center gap-2 mt-12 pb-6">
              <Button
                variant="outline"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 text-xs cursor-pointer"
              >
                Anterior
              </Button>
              
              <span className="text-xs font-sans font-semibold text-gray-500 mx-2">
                Página {page} de {Math.ceil(total / limit)}
              </span>
              
              <Button
                variant="outline"
                onClick={() => setPage(p => Math.min(Math.ceil(total / limit), p + 1))}
                disabled={page === Math.ceil(total / limit)}
                className="px-4 py-2 text-xs cursor-pointer"
              >
                Siguiente
              </Button>
            </div>
          )}
        </div>

      </div>

      {/* Modal de Vista Rápida */}
      <QuickViewModal
        product={quickViewProduct}
        isOpen={isQuickViewOpen}
        onClose={handleCloseQuickView}
      />

    </div>
  );
}
