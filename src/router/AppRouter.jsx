import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Layout } from '../components/layout/Layout';
import Home from '../pages/Home';
import Catalogo from '../pages/Catalogo';
import ProductDetail from '../pages/ProductDetail';
import DisenaPedido from '../pages/DisenaPedido';
import Carrito from '../pages/Carrito';
import Nosotros from '../pages/Nosotros';
import Contacto from '../pages/Contacto';
import Admin from '../pages/Admin';
import ErrorPage from '../pages/ErrorPage';
import AdminLogin from '../pages/AdminLogin';

import { ProtectedAdminRoute } from '../components/ProtectedAdminRoute';
import { ProtectedRoute } from '../components/ProtectedRoute';

// Nuevas páginas del flujo de compra y favoritos
import Favoritos from '../pages/Favoritos';
import Checkout from '../pages/Checkout';
import CheckoutSuccess from '../pages/CheckoutSuccess';

// Páginas de cliente y autenticación
import Login from '../pages/Login';
import Register from '../pages/Register';
import Profile from '../pages/Profile';
import MisPedidos from '../pages/MisPedidos';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import MiPerfil from '../pages/MiPerfil';
import MisPedidosPersonalizados from '../pages/MisPedidosPersonalizados';

/**
 * Enrutador principal de la aplicación.
 * Define la estructura anidada con Layout como contenedor base.
 */
export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="catalogo" element={<Catalogo />} />
        <Route path="producto/:slug" element={<ProductDetail />} />
        <Route path="disena-pedido" element={<DisenaPedido />} />
        <Route path="carrito" element={<Carrito />} />
        <Route path="nosotros" element={<Nosotros />} />
        <Route path="contacto" element={<Contacto />} />
        <Route path="admin" element={
          <ProtectedAdminRoute>
            <Admin />
          </ProtectedAdminRoute>
        } />
        <Route path="admin-login" element={<AdminLogin />} />

        {/* Nuevas rutas de la Fase 1.5.1 */}
        <Route path="favoritos" element={<Favoritos />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="checkout/success" element={<CheckoutSuccess />} />

        {/* Nuevas rutas de autenticación y perfil de clientes */}
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="perfil" element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        } />
        <Route path="mi-perfil" element={
          <ProtectedRoute>
            <MiPerfil />
          </ProtectedRoute>
        } />
        <Route path="mis-pedidos" element={
          <ProtectedRoute>
            <MisPedidos />
          </ProtectedRoute>
        } />
        <Route path="mis-pedidos-personalizados" element={
          <ProtectedRoute>
            <MisPedidosPersonalizados />
          </ProtectedRoute>
        } />

        {/* Ruta comodín 404 */}
        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Routes>
  );
};
