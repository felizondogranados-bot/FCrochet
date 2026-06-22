import { supabase } from '../lib/supabase';
import { getProductImage, getPublicImageUrl } from '../utils/storageHelpers';

/**
 * Normaliza un producto proveniente de Supabase al esquema unificado camelCase de la aplicación.
 * Evita exponer respuestas crudas o mezclas de formatos.
 */
const normalizeProduct = (item) => {
  if (!item) return null;

  const mainImg = getProductImage(item);

  // Procesar imágenes adicionales si existen en la relación producto_imagenes
  let additionalImgs = [];
  if (item.producto_imagenes && Array.isArray(item.producto_imagenes)) {
    additionalImgs = item.producto_imagenes
      .sort((a, b) => (a.orden || 1) - (b.orden || 1))
      .map((imgObj) => getPublicImageUrl(imgObj.imagen))
      .filter(Boolean);
  }

  // Combinar imagen principal con adicionales asegurando que no se dupliquen
  const imagenes = [mainImg, ...additionalImgs.filter((url) => url !== mainImg)];

  return {
    id: item.id,
    slug: item.slug || '',
    nombre: item.nombre || '',
    descripcion: item.descripcion || '',
    precio: Number(item.precio) || 0,
    stock: Number(item.stock) || 0,
    imagenPrincipal: mainImg,
    imagenes: imagenes,
    destacado: !!item.destacado,
    nuevo: !!item.nuevo,
    personalizable: !!item.personalizable,
    categoriaId: item.categoria_id,
    categoria: item.categorias?.nombre || 'Sin categoría',
    activo: item.activo !== false,
    createdAt: item.created_at
  };
};

export const productService = {
  /**
   * Obtiene todos los productos activos con paginación, filtros y ordenación por fecha de creación desc.
   * 
   * @param {Object} options - Parámetros de filtrado y paginación
   * @returns {Promise<{ products: Array, total: number }>} Lista de productos y total de registros
   */
  getProducts: async ({
    page = 1,
    limit = 12,
    categoryId = null,
    filterFeatured = false,
    filterNew = false,
    filterCustom = false,
    searchTerm = "",
    maxPrice = null,
    sortBy = "recientes"
  } = {}) => {
    try {
      // Si el filtro de categoría es un string con nombre de categoría, hacemos join inner para filtrar
      const isNamedCategory = categoryId && categoryId !== "Todas" && isNaN(Number(categoryId));

      let selectQuery = '*, categorias(nombre)';
      if (isNamedCategory) {
        selectQuery = '*, categorias!inner(nombre)';
      }

      let query = supabase
        .from('productos')
        .select(selectQuery, { count: 'exact' })
        .eq('activo', true);

      // Filtro por categoría (puede ser ID numérico o Nombre string)
      if (categoryId && categoryId !== "Todas") {
        if (!isNaN(Number(categoryId))) {
          query = query.eq('categoria_id', Number(categoryId));
        } else {
          query = query.eq('categorias.nombre', categoryId);
        }
      }

      if (filterFeatured) {
        query = query.eq('destacado', true);
      }

      if (filterNew) {
        query = query.eq('nuevo', true);
      }

      if (filterCustom) {
        query = query.eq('personalizable', true);
      }

      if (searchTerm) {
        query = query.or(`nombre.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%`);
      }

      if (maxPrice) {
        query = query.lte('precio', maxPrice);
      }

      // Ordenación
      if (sortBy === "precio_asc") {
        query = query.order('precio', { ascending: true });
      } else if (sortBy === "precio_desc") {
        query = query.order('precio', { ascending: false });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      // Aplicar rango para paginación
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        products: (data || []).map(normalizeProduct),
        total: count || 0
      };
    } catch (error) {
      console.error("Error en productService.getProducts:", error);
      throw error;
    }
  },

  /**
   * Obtiene un producto activo por su Slug (incluyendo imágenes adicionales).
   * 
   * @param {string} slug - Slug único del producto
   * @returns {Promise<Object>} Producto normalizado
   */
  getProductBySlug: async (slug) => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(nombre), producto_imagenes(*)')
        .eq('slug', slug)
        .eq('activo', true)
        .single();

      if (error) throw error;
      if (!data) throw new Error("Producto no encontrado");

      return normalizeProduct(data);
    } catch (error) {
      console.error(`Error en productService.getProductBySlug(${slug}):`, error);
      throw error;
    }
  },

  /**
   * Obtiene un producto activo por su ID (incluyendo imágenes adicionales).
   * 
   * @param {number|string} id - ID del producto
   * @returns {Promise<Object>} Producto normalizado
   */
  getProductById: async (id) => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(nombre), producto_imagenes(*)')
        .eq('id', id)
        .eq('activo', true)
        .single();

      if (error) throw error;
      if (!data) throw new Error("Producto no encontrado");

      return normalizeProduct(data);
    } catch (error) {
      console.error(`Error en productService.getProductById(${id}):`, error);
      throw error;
    }
  },

  /**
   * Obtiene productos destacados activos.
   * 
   * @param {number} limit - Límite de productos a obtener
   * @returns {Promise<Array>} Lista de productos normalizada
   */
  getFeaturedProducts: async (limit = 4) => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(nombre)')
        .eq('activo', true)
        .eq('destacado', true)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []).map(normalizeProduct);
    } catch (error) {
      console.error("Error en productService.getFeaturedProducts:", error);
      throw error;
    }
  },

  /**
   * Obtiene productos nuevos activos.
   * 
   * @param {number} limit - Límite de productos a obtener
   * @returns {Promise<Array>} Lista de productos normalizada
   */
  getNewProducts: async (limit = 4) => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(nombre)')
        .eq('activo', true)
        .eq('nuevo', true)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []).map(normalizeProduct);
    } catch (error) {
      console.error("Error en productService.getNewProducts:", error);
      throw error;
    }
  },

  /**
   * Obtiene productos activos pertenecientes a una categoría específica.
   * 
   * @param {number|string} categoryId - ID de la categoría
   * @returns {Promise<Array>} Lista de productos normalizada
   */
  getProductsByCategory: async (categoryId) => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(nombre)')
        .eq('activo', true)
        .eq('categoria_id', categoryId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(normalizeProduct);
    } catch (error) {
      console.error(`Error en productService.getProductsByCategory(${categoryId}):`, error);
      throw error;
    }
  },

  /**
   * Busca productos activos cuyo nombre o descripción contengan el término.
   * 
   * @param {string} searchTerm - Término de búsqueda
   * @returns {Promise<Array>} Lista de productos normalizada
   */
  searchProducts: async (searchTerm) => {
    try {
      if (!searchTerm) return [];
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(nombre)')
        .eq('activo', true)
        .or(`nombre.ilike.%${searchTerm}%,descripcion.ilike.%${searchTerm}%`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(normalizeProduct);
    } catch (error) {
      console.error(`Error en productService.searchProducts(${searchTerm}):`, error);
      throw error;
    }
  },

  /**
   * Obtiene todos los productos (incluyendo activos e inactivos/ocultos) para el panel de administración.
   */
  getAllProductsAdmin: async () => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('*, categorias(nombre)')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(normalizeProduct);
    } catch (error) {
      console.error("Error en productService.getAllProductsAdmin:", error);
      throw error;
    }
  },

  /**
   * Crea un nuevo producto autogenerando el slug.
   */
  createProduct: async (productData) => {
    try {
      const slug = productData.nombre
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-');

      const payload = {
        nombre: productData.nombre,
        descripcion: productData.descripcion,
        precio: Number(productData.precio),
        stock: Number(productData.stock || 0),
        imagen_principal: productData.imagen_principal,
        destacado: !!productData.destacado,
        nuevo: !!productData.nuevo,
        personalizable: !!productData.personalizable,
        activo: productData.activo !== false,
        categoria_id: Number(productData.categoria_id),
        slug
      };

      console.log("Payload producto:", payload);

      const { data, error } = await supabase
        .from('productos')
        .insert(payload)
        .select()
        .single();

      if (error) {
        console.error("ERROR COMPLETO:", error);
        alert(JSON.stringify(error, null, 2));
        throw error;
      }

      return normalizeProduct(data);

    } catch (error) {
      console.error("Error en productService.createProduct:", error);
      throw error;
    }
  },
  /**
   * Actualiza un producto existente recalculando el slug si es necesario.
   */
  updateProduct: async (id, productData) => {
    try {
      const payload = {
        nombre: productData.nombre,
        descripcion: productData.descripcion,
        precio: Number(productData.precio),
        stock: Number(productData.stock || 0),
        destacado: !!productData.destacado,
        nuevo: !!productData.nuevo,
        personalizable: !!productData.personalizable,
        activo: productData.activo !== false,
        categoria_id: Number(productData.categoria_id)
      };

      if (productData.nombre) {
        payload.slug = productData.nombre
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .trim()
          .replace(/\s+/g, '-')
          .replace(/[^\w\-]+/g, '')
          .replace(/\-\-+/g, '-');
      }

      if (productData.imagen_principal) {
        payload.imagen_principal = productData.imagen_principal;
      }

      const { data, error } = await supabase
        .from('productos')
        .update(payload)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return normalizeProduct(data);
    } catch (error) {
      console.error(`Error en productService.updateProduct(${id}):`, error);
      throw error;
    }
  },

  /**
   * Cambia el estado activo de un producto (true/false).
   */
  toggleProductStatus: async (id, newStatus) => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .update({ activo: newStatus })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return normalizeProduct(data);
    } catch (error) {
      console.error(`Error en productService.toggleProductStatus(${id}):`, error);
      throw error;
    }
  },

  /**
   * Sube una imagen al bucket público 'productos' de Supabase Storage.
   * Valida tamaño máximo de 5 MB y formatos jpg, jpeg, png, webp.
   */
  uploadProductImage: async (file) => {
    try {
      // 1. Validar tamaño (5 MB = 5 * 1024 * 1024 bytes)
      const maxBytes = 5 * 1024 * 1024;
      if (file.size > maxBytes) {
        throw new Error("El archivo supera el límite permitido de 5 MB.");
      }

      // 2. Validar formato
      const fileExt = file.name.split('.').pop().toLowerCase();
      const validExtensions = ['jpg', 'jpeg', 'png', 'webp'];
      if (!validExtensions.includes(fileExt)) {
        throw new Error("Formato no permitido. Use únicamente JPG, JPEG, PNG o WEBP.");
      }

      // 3. Subir archivo
      const fileName = `admin_upload_${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = fileName;

      const { data, error } = await supabase.storage
        .from('productos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) throw error;

      // Obtener url pública
      const publicUrl = getPublicImageUrl(filePath);

      return {
        path: filePath,
        url: publicUrl
      };
    } catch (error) {
      console.error("Error en productService.uploadProductImage:", error);
      throw error;
    }
  },

  /**
   * Oculta un producto aplicando borrado lógico.
   */
  deleteProduct: async (id) => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .update({ activo: false })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return { success: true, data: normalizeProduct(data) };
    } catch (error) {
      console.error(`Error en productService.deleteProduct(${id}):`, error);
      throw error;
    }
  },

  /**
   * Obtiene el precio máximo de los productos activos.
   */
  getMaxPrice: async () => {
    try {
      const { data, error } = await supabase
        .from('productos')
        .select('precio')
        .eq('activo', true)
        .order('precio', { ascending: false })
        .limit(1);

      if (error) throw error;
      if (data && data.length > 0) {
        return Number(data[0].precio);
      }
      return 25000;
    } catch (error) {
      console.error("Error en productService.getMaxPrice:", error);
      return 25000;
    }
  }
};
