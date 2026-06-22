import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaUser, FaEnvelope, FaLock, FaUserPlus } from 'react-icons/fa';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';

export default function Register() {
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanNombre = nombre.trim();
    const cleanApellido = apellido.trim();
    const cleanEmail = email.trim();

    // 1. Validar campos obligatorios
    if (!cleanNombre || !cleanApellido || !cleanEmail || !password || !confirmPassword) {
      toast.error("Complete todos los campos.");
      return;
    }

    // 2. Validar correo válido
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      toast.error("Por favor, introduce un correo electrónico válido.");
      return;
    }

    // 3. Validar longitud mínima de contraseña
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    // 4. Validar coincidencia de contraseñas
    if (password !== confirmPassword) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }

    setLoading(true);
    try {
      // Registrar usuario en Supabase Auth
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
      });

      if (error) {
        toast.error(`No fue posible crear la cuenta: ${error.message}`);
        console.error("Error Supabase signUp:", error);
        setLoading(false);
        return;
      }

      const user = data?.user;
      if (!user) {
        toast.error("No se pudo obtener el usuario creado.");
        setLoading(false);
        return;
      }

      // Crear automáticamente el perfil del cliente en la DB
      const { error: profileError } = await supabase
        .from('perfiles')
        .insert({
          id: user.id,
          nombre: `${cleanNombre} ${cleanApellido}`,
          rol: 'cliente'
        });

      if (profileError) {
        console.error('Error creando perfil:', profileError);
        toast.error(profileError.message);
      }

      if (profileError) {
        console.error("Error al crear el perfil del cliente en la DB:", profileError);
      }

      toast.success("Cuenta creada correctamente.");

      // Si la sesión ya se inició automáticamente
      if (data?.session) {
        navigate('/');
      } else {
        // Redirigir a login para iniciar sesión si requiere confirmación
        toast.success("Por favor verifica tu correo si es necesario.");
        navigate('/login');
      }
    } catch (err) {
      console.error("Excepción durante el registro:", err);
      toast.error("Ocurrió un error inesperado al registrar el usuario.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-md mx-auto px-4 py-12 md:py-16"
    >
      <div className="bg-white border border-[#FFE7F0] p-8 rounded-3xl shadow-sm relative overflow-hidden">
        {/* Glow de fondo premium */}
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-[#FFE7F0] rounded-full blur-3xl opacity-60 pointer-events-none"></div>
        <div className="absolute -left-10 -top-10 w-40 h-40 bg-[#FFE7F0] rounded-full blur-3xl opacity-30 pointer-events-none"></div>

        <div className="text-center mb-8 relative z-10">
          <h1 className="text-3xl font-serif font-bold text-[#4A4A4A] mb-2">
            Crear Cuenta
          </h1>
          <p className="text-xs text-[#6B6B6B] font-sans">
            Regístrate para realizar compras y guardar tus favoritos
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 font-sans relative z-10">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Nombre
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <FaUser className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Juan"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Apellido
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <FaUser className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  placeholder="Pérez"
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Correo Electrónico
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <FaEnvelope className="w-3.5 h-3.5" />
              </span>
              <input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <FaLock className="w-3.5 h-3.5" />
              </span>
              <input
                type="password"
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Confirmar Contraseña
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <FaLock className="w-3.5 h-3.5" />
              </span>
              <input
                type="password"
                placeholder="Confirmar"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                disabled={loading}
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full py-3 mt-4"
            disabled={loading}
          >
            <FaUserPlus className="text-xs" />
            <span>{loading ? "Creando cuenta..." : "Crear Cuenta"}</span>
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-[#FFE7F0] text-center font-sans text-xs relative z-10">
          <p className="text-[#6B6B6B]">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" className="text-[#FF4F8B] font-semibold hover:underline">
              Iniciar Sesión
            </Link>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
