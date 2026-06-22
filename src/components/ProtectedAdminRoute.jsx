import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { DetailSkeleton } from './ui/Skeleton';

/**
 * Componente Guard que protege las rutas reservadas para el rol Administrador.
 * Si no está autenticado o no es administrador, redirige al inicio ("/").
 */
export const ProtectedAdminRoute = ({ children }) => {
  const { user, isAdmin, loading } = useAuth();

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

  // Si no hay sesión o no tiene el rol de administrador, redirigir
  if (!user || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Permitir el acceso si es administrador
  return children;
};

export default ProtectedAdminRoute;
