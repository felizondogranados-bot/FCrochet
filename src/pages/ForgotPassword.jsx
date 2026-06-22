import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaEnvelope, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Redirigir si ya tiene sesión normal iniciada
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  // Manejar el temporizador de cooldown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();

    if (!cleanEmail) {
      toast.error("Por favor, ingresa tu correo electrónico.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      toast.error("Por favor, introduce un correo electrónico válido.");
      return;
    }

    setLoading(true);
    const timestamp = new Date().toISOString();
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        console.log(`[AUTH AUDIT] Solicitud de recuperación fallida para: ${cleanEmail} a las ${timestamp}. Error: ${error.message}`);
        toast.error(error.message);
        return;
      }

      console.log(`[AUTH AUDIT] Solicitud de recuperación exitosa para: ${cleanEmail} a las ${timestamp}.`);
      setSubmitted(true);
      setCooldown(60);
      toast.success("Correo de recuperación enviado.");
    } catch (err) {
      console.error("Excepción en recuperación de contraseña:", err);
      console.log(`[AUTH AUDIT] Excepción de recuperación para: ${cleanEmail} a las ${timestamp}. Error: ${err.message || err}`);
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
            Recuperar Contraseña
          </h1>
          <p className="text-xs text-[#6B6B6B] font-sans">
            Ingresa tu correo para recibir un enlace de restauración
          </p>
        </div>

        {submitted ? (
          <div className="space-y-6 font-sans relative z-10">
            <div className="bg-green-50 border border-green-100 rounded-2xl p-6 text-center">
              <FaCheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-base font-bold text-green-800 mb-2">
                ✓ Correo enviado
              </h3>
              <p className="text-sm text-green-700 leading-relaxed">
                Hemos enviado un enlace de recuperación a:<br />
                <strong className="text-green-950 font-semibold">{email}</strong>
              </p>
              <div className="mt-4 pt-4 border-t border-green-100 text-xs text-green-600">
                Revisa también Spam y Promociones.
              </div>
            </div>

            <div className="text-center">
              {cooldown > 0 ? (
                <p className="text-xs text-gray-500">
                  Podrás solicitar otro correo en <span className="font-bold text-[#FF4F8B]">{cooldown}</span> segundos.
                </p>
              ) : (
                <button
                  onClick={() => setSubmitted(false)}
                  className="text-xs text-[#FF4F8B] hover:underline font-semibold"
                >
                  Volver a intentar con otro correo
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-[#FFE7F0] text-center">
              <Link to="/login" className="inline-flex items-center gap-2 text-xs text-[#FF4F8B] font-semibold hover:underline">
                <FaArrowLeft className="w-3 h-3" />
                Volver a Iniciar Sesión
              </Link>
            </div>
          </div>
        ) : (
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

            <Button
              type="submit"
              variant="primary"
              className="w-full py-3.5 mt-2"
              disabled={loading || cooldown > 0}
            >
              <span>
                {loading
                  ? "Enviando..."
                  : cooldown > 0
                  ? `Reenviar en ${cooldown}s`
                  : "Enviar Enlace de Recuperación"}
              </span>
            </Button>

            <div className="pt-6 border-t border-[#FFE7F0] text-center">
              <Link to="/login" className="inline-flex items-center gap-2 text-xs text-[#FF4F8B] font-semibold hover:underline">
                <FaArrowLeft className="w-3 h-3" />
                Volver a Iniciar Sesión
              </Link>
            </div>
          </form>
        )}
      </div>
    </motion.div>
  );
}
