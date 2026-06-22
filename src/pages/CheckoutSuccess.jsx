import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCheckCircle, FaShoppingBag, FaHome } from 'react-icons/fa';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';

/**
 * Vista de Éxito al completar el Checkout.
 */
export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  
  // Obtener el ID del pedido generado de los query params
  const orderId = searchParams.get('orderId') || `FC-2026-${Math.floor(100 + Math.random() * 900)}`;

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-md mx-auto px-4 py-20 text-center flex flex-col items-center justify-center min-h-[70vh]"
    >
      {/* Icono de Éxito Animado */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 100 }}
        className="w-24 h-24 bg-[#FFE7F0] text-[#FF4F8B] rounded-full flex items-center justify-center text-5xl mb-6 shadow-xs border border-[#F7C6D8]"
      >
        <FaCheckCircle className="animate-pulse" />
      </motion.div>

      <span className="text-[#FF8A3D] font-sans font-bold text-xs uppercase tracking-widest mb-2 block">
        ¡Enhorabuena!
      </span>
      
      <h1 className="text-3xl md:text-4xl text-[#4A4A4A] font-serif font-bold mb-4">
        Pedido Preparado
      </h1>
      
      {/* Número de Pedido */}
      <div className="bg-[#FFE7F0]/30 border border-[#F7C6D8] rounded-xl px-5 py-2.5 mb-6 inline-block font-sans text-sm">
        <span className="text-gray-400 font-semibold mr-1.5">Número de pedido:</span>
        <strong className="text-[#FF4F8B] font-bold tracking-wider">{orderId}</strong>
      </div>

      <div className="space-y-4 font-sans text-sm text-[#6B6B6B] leading-relaxed mb-8 max-w-sm">
        <p>
          Pedido preparado correctamente. <strong>Gracias por confiar en Flowers Crochet.</strong>
        </p>
        <p className="text-xs text-gray-400">
          Próximamente podrás consultar el estado de tus pedidos e historial de compras en tiempo real desde tu cuenta.
        </p>
      </div>

      {/* Botones de Navegación */}
      <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
        <Link to="/catalogo" className="w-full sm:w-auto">
          <Button variant="primary" className="w-full">
            <FaShoppingBag />
            <span>Seguir Comprando</span>
          </Button>
        </Link>
        <Link to="/" className="w-full sm:w-auto">
          <Button variant="secondary" className="w-full">
            <FaHome />
            <span>Volver al Inicio</span>
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
