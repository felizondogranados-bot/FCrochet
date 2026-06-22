import React, { createContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(() => {
    const localData = localStorage.getItem('fc_favorites');
    return localData ? JSON.parse(localData) : [];
  });

  useEffect(() => {
    localStorage.setItem('fc_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (productId) => {
    setFavorites((prevFavorites) => {
      const isAlreadyFav = prevFavorites.includes(productId);
      if (isAlreadyFav) {
        toast("Eliminado de tus favoritos", {
          icon: '🤍',
          style: {
            background: '#FFFDFD',
            color: '#6B6B6B',
            border: '1px solid #E5E4E7',
            fontFamily: 'Poppins, sans-serif',
          },
        });
        return prevFavorites.filter((id) => id !== productId);
      } else {
        toast.success("¡Agregado a tus favoritos!", {
          icon: '❤️',
          style: {
            background: '#FFE7F0',
            color: '#FF4F8B',
            border: '1px solid #F7C6D8',
            fontFamily: 'Poppins, sans-serif',
          },
        });
        return [...prevFavorites, productId];
      }
    });
  };

  const isFavorite = (productId) => {
    return favorites.includes(productId);
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      toggleFavorite,
      isFavorite
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};
