import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaEnvelope, FaLock, FaSignInAlt } from 'react-icons/fa';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanEmail = email.trim();

    // 1. Validar campos obligatorios
    if (!cleanEmail || !password.trim()) {
      toast.error("Complete todos los campos.");
      return;
    }

    // 2. Validar formato de correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      toast.error("Por favor, introduce un correo electrónico válido.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      console.log("DATA LOGIN:", data);
      console.log("ERROR LOGIN:", error);
      if (error) {
        console.error(error);
        toast.error(error.message);
        return;
      }

      toast.success("Bienvenido nuevamente.");
      navigate('/');
    } catch (err) {
      console.error("Excepción al iniciar sesión:", err);
      toast.error("Ocurrió un error inesperado. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-md mx-auto px-4 py-16 md:py-24"
    >
      <div className="bg-white border border-[#FFE7F0] p-8 rounded-3xl shadow-sm relative overflow-hidden">
        {/* Glow de fondo premium */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#FFE7F0] rounded-full blur-3xl opacity-60 pointer-events-none"></div>
        <div className="absolute -left-10 -top-10 w-40 h-40 bg-[#FFE7F0] rounded-full blur-3xl opacity-30 pointer-events-none"></div>

        <div className="text-center mb-8 relative z-10">
          <h1 className="text-3xl font-serif font-bold text-[#4A4A4A] mb-2">
            Iniciar Sesión
          </h1>
          <p className="text-xs text-[#6B6B6B] font-sans">
            Ingresa a tu cuenta para continuar en Flowers Crochet
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 font-sans relative z-10">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
              Correo Electrónico
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <FaEnvelope className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                Contraseña
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-[#FF4F8B] hover:underline font-semibold"
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <FaLock className="w-4 h-4" />
              </span>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                disabled={loading}
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full py-3.5 mt-2"
            disabled={loading}
          >
            <FaSignInAlt className="text-xs" />
            <span>{loading ? "Iniciando sesión..." : "Iniciar Sesión"}</span>
          </Button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#FFE7F0] text-center font-sans text-xs relative z-10">
          <p className="text-[#6B6B6B]">
            ¿No tienes una cuenta?{' '}
            <Link to="/register" className="text-[#FF4F8B] font-semibold hover:underline">
              Crear Cuenta
            </Link>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
