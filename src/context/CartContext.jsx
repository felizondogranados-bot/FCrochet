import React, { createContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { generateId } from '../utils/generateId';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(() => {
    const localData = localStorage.getItem('fc_cart');
    return localData ? JSON.parse(localData) : [];
  });

  useEffect(() => {
    localStorage.setItem('fc_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1, customDetails = null) => {
    setCart((prevCart) => {
      let activeProduct = product;
      
      // Si el producto es nulo y tenemos personalización, creamos un producto simulado representativo
      if (!product && customDetails) {
        const productType = customDetails.tipo || customDetails.tipoProducto;
        const basePrice = customDetails.precio || customDetails.precioTotal;
        const primaryCol = customDetails.colorPrincipal || customDetails.colorBase;
        const secondaryCol = customDetails.colorSecundario || customDetails.colorDetalles;

        activeProduct = {
          id: 'custom_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
          nombre: `Pedido: ${productType}`,
          precio: basePrice,
          imagenPrincipal: "/images/flor-naranja.png", // Imagen decorativa por defecto
          categoria: productType,
          descripcion: `Pedido personalizado. Colores: ${primaryCol} y ${secondaryCol}.`,
          stock: 99,
          personalizable: true
        };
      }

      // Si tiene detalles de personalización del asistente
      if (customDetails) {
        const newItem = {
          cartItemId: generateId('cart'),
          product: activeProduct,
          quantity,
          customDetails: {
            tipo: customDetails.tipo || customDetails.tipoProducto,
            tamaño: customDetails.tamaño || customDetails.sizeChoice || "N/A",
            colorPrincipal: customDetails.colorPrincipal || customDetails.colorBase,
            colorSecundario: customDetails.colorSecundario || customDetails.colorDetalles,
            extras: customDetails.extras || [],
            dedicatoria: customDetails.dedicatoria || "",
            precio: customDetails.precio || customDetails.precioTotal
          },
          priceUnit: customDetails.precio || customDetails.precioTotal || activeProduct.precio,
        };

        toast.success(`¡Pedido personalizado agregado al carrito!`, {
          style: {
            background: '#FFE7F0',
            color: '#FF4F8B',
            border: '1px solid #F7C6D8',
            fontFamily: 'Poppins, sans-serif',
          },
          iconTheme: {
            primary: '#FF4F8B',
            secondary: '#FFE7F0',
          },
        });
        return [...prevCart, newItem];
      }

      // Si es un producto estándar, buscar si ya existe para agruparlo
      const existingIndex = prevCart.findIndex(
        (item) => item.product.id === product.id && !item.customDetails
      );

      if (existingIndex > -1) {
        const updatedCart = [...prevCart];
        const newQty = updatedCart[existingIndex].quantity + quantity;
        
        if (product.stock && newQty > product.stock) {
          toast.error(`Lo sentimos, el stock disponible es de ${product.stock} unidades.`, {
            style: { fontFamily: 'Poppins, sans-serif' }
          });
          return prevCart;
        }

        updatedCart[existingIndex].quantity = newQty;
        toast.success(`Cantidad de ${product.nombre} actualizada`, {
          style: {
            background: '#FFE7F0',
            color: '#FF4F8B',
            border: '1px solid #F7C6D8',
            fontFamily: 'Poppins, sans-serif',
          },
        });
        return updatedCart;
      } else {
        const newItem = {
          cartItemId: generateId('cart'),
          product,
          quantity,
          customDetails: null,
          priceUnit: product.precio,
        };
        toast.success(`¡${product.nombre} agregado al carrito!`, {
          style: {
            background: '#FFE7F0',
            color: '#FF4F8B',
            border: '1px solid #F7C6D8',
            fontFamily: 'Poppins, sans-serif',
          },
          iconTheme: {
            primary: '#FF4F8B',
            secondary: '#FFE7F0',
          },
        });
        return [...prevCart, newItem];
      }
    });
  };

  const removeFromCart = (cartItemId) => {
    setCart((prevCart) => {
      const item = prevCart.find((i) => i.cartItemId === cartItemId);
      if (item) {
        toast.error(`"${item.product.nombre}" eliminado del carrito`, {
          style: {
            background: '#FFFDFD',
            color: '#6B6B6B',
            fontFamily: 'Poppins, sans-serif',
          },
        });
      }
      return prevCart.filter((i) => i.cartItemId !== cartItemId);
    });
  };

  const updateQuantity = (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.cartItemId === cartItemId) {
          if (item.product.stock && newQuantity > item.product.stock) {
            toast.error(`Límite de stock alcanzado (${item.product.stock} unidades)`, {
              style: { fontFamily: 'Poppins, sans-serif' }
            });
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCart([]);
    toast.success('Carrito vaciado correctamente', {
      style: {
        background: '#FFE7F0',
        color: '#FF4F8B',
        fontFamily: 'Poppins, sans-serif',
      }
    });
  };

  const cartSubtotal = cart.reduce((acc, item) => acc + (item.priceUnit * item.quantity), 0);
  const cartTotal = cartSubtotal; // Preparado para agregar costos de envío si es necesario
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartSubtotal,
      cartTotal,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
