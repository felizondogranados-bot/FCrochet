import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaShoppingCart, FaBars, FaTimes, FaHeart } from 'react-icons/fa';
import { useCart } from '../../hooks/useCart';
import { useFavorites } from '../../hooks/useFavorites';
import { appConfig } from '../../config/appConfig';
import { UserMenu } from '../ui/UserMenu';
import { useAuth } from '../../hooks/useAuth';

/**
 * Navbar responsivo premium con badges dinámicos y menú de cuenta.
 */
export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { cartCount } = useCart();
  const { favorites } = useFavorites();
  const { user, profile, logout } = useAuth();

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const navLinks = [
    { path: "/", label: "Inicio" },
    { path: "/catalogo", label: "Catálogo" },
    { path: "/disena-pedido", label: "Diseña tu Pedido" },
    { path: "/nosotros", label: "Nosotros" },
    { path: "/contacto", label: "Contacto" }
  ];

  const activeStyle = ({ isActive }) => 
    `font-sans font-semibold text-sm transition-colors cursor-pointer relative py-1 ${
      isActive ? "text-[#FF4F8B]" : "text-[#4A4A4A] hover:text-[#FF4F8B]"
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-[#FFFDFD]/90 backdrop-blur-md border-b border-[#FFE7F0] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0" onClick={closeMenu}>
            <img 
              src="/images/logo.jpg" 
              alt={appConfig.appName} 
              className="w-12 h-12 rounded-full object-cover border border-[#F7C6D8]"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
            <span className="font-serif font-bold text-xl md:text-2xl text-[#4A4A4A] tracking-wide">
              Flowers<span className="text-[#FF4F8B]">Crochet</span>
            </span>
          </Link>

          {/* Enlaces Desktop */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <NavLink key={link.path} to={link.path} className={activeStyle}>
                {({ isActive }) => (
                  <>
                    {link.label}
                    {isActive && (
                      <motion.span 
                        layoutId="activeDot"
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[#FF4F8B] rounded-full" 
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Acciones */}
          <div className="flex items-center gap-2 md:gap-4">
            
            {/* Favoritos */}
            <Link 
              to="/favoritos" 
              className="relative p-2 text-[#4A4A4A] hover:text-[#FF4F8B] transition-colors flex items-center gap-1.5"
              title="Mis Favoritos"
            >
              <FaHeart className="w-5 h-5 text-gray-400 hover:text-[#FF4F8B] transition-colors" />
              <span className="hidden sm:inline font-sans text-sm font-semibold text-[#4A4A4A] hover:text-[#FF4F8B]">Favoritos</span>
              {favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FF8A3D] text-white text-[9px] font-sans font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {favorites.length}
                </span>
              )}
            </Link>

            {/* Carrito */}
            <Link 
              to="/carrito" 
              className="relative p-2 text-[#4A4A4A] hover:text-[#FF4F8B] transition-colors flex items-center gap-1.5"
              title="Mi Carrito"
            >
              <FaShoppingCart className="w-5 h-5 text-gray-400 hover:text-[#FF4F8B] transition-colors" />
              <span className="hidden sm:inline font-sans text-sm font-semibold text-[#4A4A4A] hover:text-[#FF4F8B]">Carrito</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#FF4F8B] text-white text-[9px] font-sans font-bold w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Separador */}
            <span className="h-6 w-[1px] bg-[#FFE7F0] hidden md:block"></span>

            {/* Menú de Usuario (Mi Cuenta) */}
            <div className="hidden md:block">
              <UserMenu />
            </div>

            {/* Hamburguesa Móvil */}
            <button 
              onClick={toggleMenu} 
              className="lg:hidden p-2 text-[#4A4A4A] hover:text-[#FF4F8B] transition-colors cursor-pointer"
              aria-label="Abrir menú"
            >
              {isOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
            </button>

          </div>

        </div>
      </div>

      {/* Menú Móvil */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden bg-white border-b border-[#FFE7F0]"
          >
            <div className="px-4 pt-2 pb-6 space-y-2 flex flex-col">
              {navLinks.map((link) => (
                <NavLink 
                  key={link.path} 
                  to={link.path} 
                  onClick={closeMenu}
                  className={({ isActive }) => 
                    `px-3 py-2.5 rounded-lg font-sans font-semibold text-base transition-colors ${
                      isActive ? "bg-[#FFE7F0] text-[#FF4F8B]" : "text-[#4A4A4A] hover:bg-[#FFE7F0]/55 hover:text-[#FF4F8B]"
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              
              {/* Enlaces de Cuenta en Móvil */}
              <div className="border-t border-[#FFE7F0] pt-4 mt-2 space-y-1 flex flex-col">
                {user ? (
                  <>
                    <div className="px-3 py-1.5 text-xs font-serif font-bold text-gray-500">
                      Hola, {profile?.nombre || user?.email}
                    </div>
                    <NavLink
                      to="/mi-perfil"
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `px-3 py-2 rounded-lg font-sans font-semibold text-sm transition-colors ${
                          isActive ? "bg-[#FFE7F0] text-[#FF4F8B]" : "text-gray-600 hover:bg-[#FFE7F0]/20 hover:text-[#FF4F8B]"
                        }`
                      }
                    >
                      Mi Perfil
                    </NavLink>
                    <NavLink
                      to="/mis-pedidos"
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `px-3 py-2 rounded-lg font-sans font-semibold text-sm transition-colors ${
                          isActive ? "bg-[#FFE7F0] text-[#FF4F8B]" : "text-gray-600 hover:bg-[#FFE7F0]/20 hover:text-[#FF4F8B]"
                        }`
                      }
                    >
                      Mis Pedidos
                    </NavLink>
                    <NavLink
                      to="/mis-pedidos-personalizados"
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `px-3 py-2 rounded-lg font-sans font-semibold text-sm transition-colors ${
                          isActive ? "bg-[#FFE7F0] text-[#FF4F8B]" : "text-gray-600 hover:bg-[#FFE7F0]/20 hover:text-[#FF4F8B]"
                        }`
                      }
                    >
                      Pedidos Personalizados
                    </NavLink>
                    <button
                      onClick={() => {
                        logout();
                        closeMenu();
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg font-sans font-semibold text-sm text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Cerrar Sesión
                    </button>
                  </>
                ) : (
                  <>
                    <NavLink
                      to="/login"
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `px-3 py-2 rounded-lg font-sans font-semibold text-sm transition-colors ${
                          isActive ? "bg-[#FFE7F0] text-[#FF4F8B]" : "text-gray-600 hover:bg-[#FFE7F0]/20 hover:text-[#FF4F8B]"
                        }`
                      }
                    >
                      Iniciar Sesión
                    </NavLink>
                    <NavLink
                      to="/register"
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `px-3 py-2 rounded-lg font-sans font-semibold text-sm transition-colors ${
                          isActive ? "bg-[#FFE7F0] text-[#FF4F8B]" : "text-gray-600 hover:bg-[#FFE7F0]/20 hover:text-[#FF4F8B]"
                        }`
                      }
                    >
                      Crear Cuenta
                    </NavLink>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
