import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

/**
 * Tarjeta para representar una categoría en la Home.
 */
export const CategoryCard = ({ name, description, image }) => {
  return (
    <Link to={`/catalogo?categoria=${name}`} className="block group">
      <motion.div
        whileHover={{ y: -5 }}
        className="relative h-72 rounded-2xl overflow-hidden border border-[#FFE7F0] shadow-sm group cursor-pointer flex flex-col justify-end p-6 bg-[#FFFDFD]"
      >
        {/* Imagen de Fondo */}
        <div className="absolute inset-0 z-0">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            onError={(e) => {
              e.target.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23FFE7F0'/><text x='50%' y='50%' font-family='sans-serif' font-size='10' fill='%23FF4F8B' dominant-baseline='middle' text-anchor='middle'>Flowers Crochet</text></svg>";
            }}
          />
        </div>

        {/* Gradiente Oscuro */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent z-10"></div>

        {/* Detalles */}
        <div className="relative z-20 text-white">
          <h3 className="text-2xl font-serif font-bold mb-1 group-hover:text-[#F7C6D8] transition-colors">
            {name}
          </h3>
          <p className="text-white/80 text-xs font-sans line-clamp-2 leading-relaxed">
            {description}
          </p>
          <span className="inline-block mt-3 text-xs font-sans font-semibold text-[#F7C6D8] group-hover:translate-x-1 transition-transform duration-300">
            Ver colección &rarr;
          </span>
        </div>
      </motion.div>
    </Link>
  );
};
