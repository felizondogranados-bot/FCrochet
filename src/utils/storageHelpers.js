import { supabase } from '../lib/supabase';

/**
 * Genera la URL pública para una imagen almacenada en el bucket 'productos' de Supabase.
 * Si el path ya es una URL completa, la devuelve directamente.
 * 
 * @param {string} path - Ruta relativa dentro del bucket (ej. 'flores/ramo-rosas.png')
 * @returns {string} URL pública completa
 */
export const getPublicImageUrl = (path) => {
  if (!path) return '';
  
  // Si ya es una URL absoluta, la retornamos tal cual
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  
  // Obtener URL pública desde el cliente de Supabase
  const { data } = supabase.storage.from('productos').getPublicUrl(path);
  return data?.publicUrl || '';
};

/**
 * Obtiene la imagen principal de un producto o devuelve una imagen de respaldo (fallback)
 * si no está definida.
 * 
 * @param {Object|string} product - Objeto del producto o ruta directa de la imagen
 * @returns {string} URL de la imagen lista para renderizar
 */
export const getProductImage = (product) => {
  if (!product) return '/images/logo.jpg';
  
  // Si el argumento es un string directamente
  if (typeof product === 'string') {
    return getPublicImageUrl(product);
  }
  
  const path = product.imagenPrincipal || product.imagen_principal;
  if (!path) {
    return '/images/logo.jpg';
  }
  
  return getPublicImageUrl(path);
};
