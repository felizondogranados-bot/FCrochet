import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';
import { motionVariants } from '../styles/theme';
import { FaUser, FaEnvelope, FaTag, FaSave } from 'react-icons/fa';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, profile, refetchProfile } = useAuth();
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [updating, setUpdating] = useState(false);

  // Cargar datos iniciales del perfil
  useEffect(() => {
    if (profile) {
      setNombre(profile.nombre || '');
      setApellido(profile.apellido || '');
    }
  }, [profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanNombre = nombre.trim();
    const cleanApellido = apellido.trim();

    if (!cleanNombre || !cleanApellido) {
      toast.error("El nombre y apellido no pueden estar vacíos.");
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase
        .from('perfiles')
        .update({
          nombre: cleanNombre,
          apellido: cleanApellido
        })
        .eq('id', user.id);

      if (error) {
        toast.error("No fue posible actualizar el perfil.");
        console.error("Error actualizando perfil:", error);
        return;
      }

      await refetchProfile();
      toast.success("Perfil actualizado correctamente.");
    } catch (err) {
      console.error("Excepción actualizando perfil:", err);
      toast.error("Ocurrió un error inesperado.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-2xl mx-auto px-4 py-16 md:py-24"
    >
      <div className="bg-white border border-[#FFE7F0] p-8 md:p-10 rounded-3xl shadow-sm relative overflow-hidden">
        {/* Glow de fondo premium */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#FFE7F0] rounded-full blur-3xl opacity-50 pointer-events-none"></div>
        <div className="absolute -left-10 -top-10 w-48 h-48 bg-[#FFE7F0] rounded-full blur-3xl opacity-20 pointer-events-none"></div>

        <div className="border-b border-[#FFE7F0] pb-6 mb-8 relative z-10">
          <h1 className="text-3xl font-serif font-bold text-[#4A4A4A] mb-2">
            Mi Perfil
          </h1>
          <p className="text-xs text-[#6B6B6B] font-sans">
            Administra tus datos personales en Flowers Crochet
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 font-sans relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Nombre *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <FaUser className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                  disabled={updating}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                Apellido *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                  <FaUser className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  placeholder="Tu apellido"
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                  disabled={updating}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
              Correo Electrónico (No editable)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <FaEnvelope className="w-4 h-4" />
              </span>
              <input
                type="email"
                value={profile?.email || user?.email || ''}
                readOnly
                disabled
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-400 text-sm cursor-not-allowed outline-none font-sans"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
              Rol de Usuario
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                <FaTag className="w-4 h-4" />
              </span>
              <input
                type="text"
                value={profile?.rol === 'administrador' ? 'Administrador' : 'Cliente'}
                readOnly
                disabled
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-400 text-sm cursor-not-allowed outline-none capitalize font-sans"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              className="py-3 px-8"
              disabled={updating}
            >
              <FaSave className="text-xs" />
              <span>{updating ? "Guardando..." : "Guardar Cambios"}</span>
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
