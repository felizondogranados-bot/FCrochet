import React from 'react';
import { Button } from './Button';
import { FaExclamationTriangle } from 'react-icons/fa';

/**
 * Componente para mostrar errores de conexión o API de forma amigable.
 */
export const ErrorState = ({
  title = "Algo salió mal",
  message = "No pudimos cargar la información en este momento. Por favor, verifica tu conexión a internet e inténtalo de nuevo.",
  onRetry
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-md mx-auto">
      <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center text-3xl mb-6 border border-red-100">
        <FaExclamationTriangle />
      </div>
      
      <h3 className="text-2xl font-serif font-bold text-[#4A4A4A] mb-2">
        {title}
      </h3>
      
      <p className="text-[#6B6B6B] font-sans text-sm mb-8 leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <Button variant="primary" onClick={onRetry}>
          Intentar nuevamente
        </Button>
      )}
    </div>
  );
};
export default ErrorState;
