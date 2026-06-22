import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { DetailSkeleton } from './ui/Skeleton';

/**
 * Componente Guard que protege las rutas reservadas para clientes autenticados.
 * Si no hay sesión activa, redirige al login ("/login").
 */
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Esperar a que se termine la validación inicial del estado de sesión
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex justify-center items-center">
        <div className="w-full max-w-xl">
          <DetailSkeleton />
        </div>
      </div>
    );
  }

  // Si no hay sesión, redirigir a iniciar sesión
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Permitir el acceso si está autenticado
  return children;
};

export default ProtectedRoute;
