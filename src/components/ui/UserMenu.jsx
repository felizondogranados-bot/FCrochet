import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaUserCircle, FaLock, FaCog, FaHistory, FaSignOutAlt, FaPalette } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Dropdown de menú de usuario integrado con Supabase Auth.
 */
export const UserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { user, profile, isAdmin, logout } = useAuth();

  // Cerrar al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const userName = profile ? `${profile.nombre} ${profile.apellido || ''}`.trim() : (user?.email || "Mi Cuenta");

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 p-2 text-[#4A4A4A] hover:text-[#FF4F8B] transition-colors cursor-pointer select-none font-sans font-semibold text-sm"
        aria-label="Menú de usuario"
      >
        <FaUserCircle className="w-5 h-5 text-gray-400" />
        <span className="hidden md:inline">{user ? userName : "Mi Cuenta"}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-2 w-64 bg-white border border-[#FFE7F0] rounded-2xl shadow-lg py-4 z-50 text-left"
          >
            {/* Header del Menú */}
            <div className="px-4 pb-3 border-b border-[#FFE7F0] mb-2">
              <p className="font-serif font-bold text-[#4A4A4A] text-sm">
                {user ? userName : "Boutique Flowers Crochet"}
              </p>
              <p className="text-[10px] text-gray-400 font-sans mt-0.5">
                {user
                  ? (profile?.rol === 'administrador' ? "Administrador de la Tienda" : "Cliente Registrado")
                  : "Detalles tejidos a mano"
                }
              </p>
            </div>

            {/* Enlaces y Acciones */}
            <div className="px-2 space-y-1">
              {user ? (
                <>
                  {/* Rol Administrador - Enlace exclusivo */}
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-sans text-gray-600 hover:text-[#FF4F8B] hover:bg-[#FFE7F0]/20 rounded-lg transition-colors cursor-pointer"
                    >
                      <FaLock className="text-gray-400" />
                      <span>Administración</span>
                    </Link>
                  )}

                  {/* Enlace al perfil de cliente */}
                  <Link
                    to="/mi-perfil"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-sans text-gray-600 hover:text-[#FF4F8B] hover:bg-[#FFE7F0]/20 rounded-lg transition-colors cursor-pointer"
                  >
                    <FaUserCircle className="text-gray-400" />
                    <span>Mi Perfil</span>
                  </Link>

                  {/* Enlace a Mis Pedidos */}
                  <Link
                    to="/mis-pedidos"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-sans text-gray-600 hover:text-[#FF4F8B] hover:bg-[#FFE7F0]/20 rounded-lg transition-colors cursor-pointer"
                  >
                    <FaHistory className="text-gray-400" />
                    <span>Mis Pedidos</span>
                  </Link>

                  {/* Enlace a Pedidos Personalizados */}
                  <Link
                    to="/mis-pedidos-personalizados"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-sans text-gray-600 hover:text-[#FF4F8B] hover:bg-[#FFE7F0]/20 rounded-lg transition-colors cursor-pointer"
                  >
                    <FaPalette className="text-gray-400" />
                    <span>Pedidos Personalizados</span>
                  </Link>

                  <button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-sans text-gray-600 hover:text-red-500 hover:bg-red-50/50 rounded-lg transition-colors cursor-pointer text-left"
                  >
                    <FaSignOutAlt className="text-gray-400" />
                    <span>Cerrar Sesión</span>
                  </button>
                </>
              ) : null}
            </div>

            {!user && (
              <div className="px-2 space-y-2">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center px-3 py-2 rounded-lg bg-[#FF4F8B] text-white text-sm font-semibold"
                >
                  Iniciar Sesión
                </Link>

                <Link
                  to="/register"
                  onClick={() => setIsOpen(false)}
                  className="block w-full text-center px-3 py-2 rounded-lg border border-[#FF4F8B] text-[#FF4F8B] text-sm font-semibold"
                >
                  Crear Cuenta
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserMenu;
