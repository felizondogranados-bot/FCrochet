import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { AuthProvider } from './context/AuthContext';
import { AppRouter } from './router/AppRouter';

/**
 * Componente principal de la aplicación.
 * Configura los proveedores de estado globales y la enrutación.
 */
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
          {/* Enrutador principal */}
          <AppRouter />

          {/* Notificaciones globales react-hot-toast */}
          <Toaster
            position="bottom-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#FFFDFD',
                color: '#4A4A4A',
                border: '1px solid #FFE7F0',
                fontFamily: 'Poppins, sans-serif',
                borderRadius: '16px',
                fontSize: '14px',
                padding: '12px 24px',
                boxShadow: '0 4px 15px rgba(255, 79, 139, 0.08)'
              },
              success: {
                style: {
                  background: '#FFE7F0',
                  color: '#FF4F8B',
                  border: '1px solid #F7C6D8'
                },
                iconTheme: {
                  primary: '#FF4F8B',
                  secondary: '#FFE7F0'
                }
              },
              error: {
                style: {
                  background: '#FFFDFD',
                  color: '#6B6B6B',
                  border: '1px solid #E5E4E7'
                }
              }
            }}
          />
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
