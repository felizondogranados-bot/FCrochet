import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from './Button';

/**
 * Estado vacío para cuando no hay productos en carrito, favoritos o búsquedas.
 */
export const EmptyState = ({
  title = "No hay elementos",
  message = "Aún no has agregado nada a esta sección.",
  buttonText = "Ver Catálogo",
  buttonLink = "/catalogo"
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-md mx-auto">
      <div className="w-24 h-24 bg-[#FFE7F0] rounded-full flex items-center justify-center text-[#FF4F8B] text-5xl mb-6 animate-bounce">
        🌸
      </div>
      <h3 className="text-2xl font-serif font-bold text-[#4A4A4A] mb-2">
        {title}
      </h3>
      <p className="text-[#6B6B6B] font-sans text-sm mb-8 leading-relaxed">
        {message}
      </p>
      {buttonText && buttonLink && (
        <Link to={buttonLink}>
          <Button variant="primary">
            {buttonText}
          </Button>
        </Link>
      )}
    </div>
  );
};
