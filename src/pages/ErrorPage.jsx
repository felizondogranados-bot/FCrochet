import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';

/**
 * Vista de error 404 - Página no encontrada.
 */
export default function ErrorPage() {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-md mx-auto px-4 py-24 text-center flex flex-col items-center justify-center min-h-[60vh]"
    >
      <div className="text-8xl font-serif font-black text-[#FFE7F0] select-none relative mb-4">
        404
        <span className="absolute inset-0 flex items-center justify-center text-4xl text-[#FF4F8B] font-serif font-bold">
          🌸
        </span>
      </div>
      
      <h1 className="text-3xl font-serif font-bold text-[#4A4A4A] mb-4">
        Página no encontrada
      </h1>
      
      <p className="text-sm text-[#6B6B6B] font-sans mb-8 leading-relaxed">
        Lo sentimos, el enlace que intentas abrir no existe o ha sido movido. ¡Pero no te preocupes, puedes volver a nuestra boutique artesanal!
      </p>

      <Link to="/">
        <Button variant="primary">
          Regresar al Inicio
        </Button>
      </Link>
    </motion.div>
  );
}
