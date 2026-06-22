import { useState, useEffect, useCallback } from 'react';
import { productService } from '../services/productService';

/**
 * Hook personalizado para manejar la carga de productos de Supabase.
 * Soporta paginación, filtros combinables, búsqueda y re-búsquedas (refetch).
 * 
 * @param {Object|string} optionsInput - Opcional. Objeto de opciones de filtrado/paginación, o string de categoría para compatibilidad.
 * @returns {Object} { products, total, loading, error, refetch }
 */
export const useProducts = (optionsInput = {}) => {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Convertir parámetro de texto de categoría (antiguo) a objeto de opciones
  const options = typeof optionsInput === 'string'
    ? { categoryId: optionsInput }
    : optionsInput;

  const {
    page = 1,
    limit = 12,
    categoryId = null,
    filterFeatured = false,
    filterNew = false,
    filterCustom = false,
    searchTerm = "",
    maxPrice = null,
    sortBy = "recientes"
  } = options;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await productService.getProducts({
        page,
        limit,
        categoryId,
        filterFeatured,
        filterNew,
        filterCustom,
        searchTerm,
        maxPrice,
        sortBy
      });
      setProducts(result.products);
      setTotal(result.total);
    } catch (err) {
      setError(err.message || "Error al cargar los productos");
    } finally {
      setLoading(false);
    }
  }, [page, limit, categoryId, filterFeatured, filterNew, filterCustom, searchTerm, maxPrice, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, total, loading, error, refetch: fetchProducts };
};
