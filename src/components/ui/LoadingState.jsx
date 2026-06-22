import React from 'react';

/**
 * Indicador de carga estilizado con los colores de la marca.
 */
export const LoadingState = ({ message = "Cargando dulzura..." }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      {/* Spinner con animación suave */}
      <div className="w-12 h-12 border-4 border-[#FFE7F0] border-t-[#FF4F8B] rounded-full animate-spin mb-4"></div>
      <p className="text-[#FF4F8B] font-sans text-sm font-medium">
        {message}
      </p>
    </div>
  );
};
