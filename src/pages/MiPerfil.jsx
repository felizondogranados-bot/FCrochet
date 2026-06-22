import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, 
  FaCalendarAlt, FaLock, FaEye, FaEyeSlash, 
  FaSave, FaShieldAlt, FaTimes, FaSpinner,
  FaCheckCircle, FaExclamationTriangle
} from 'react-icons/fa';
import { useAuth } from '../hooks/useAuth';
import { profileService } from '../services/profileService';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';
import toast from 'react-hot-toast';

export default function MiPerfil() {
  const { user, profile, refetchProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Estados de carga generales
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fallback seguro de columnas de entrega
  const [hasDeliveryCols, setHasDeliveryCols] = useState(true);

  // Estados del Formulario de Perfil
  const [personalForm, setPersonalForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    telefono: ''
  });

  const [deliveryForm, setDeliveryForm] = useState({
    provincia: '',
    canton: '',
    distrito: '',
    direccion: ''
  });

  // Estado del Modal de Contraseña
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // 1. Redirigir al login si no hay sesión
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  // 2. Cargar datos del perfil
  useEffect(() => {
    async function loadProfileData() {
      if (!user) return;
      try {
        setLoading(true);
        const data = await profileService.getProfile(user.id);
        
        if (data) {
          // Detectar dinámicamente si existen las columnas de entrega
          const columnsExist = (
            'provincia' in data &&
            'canton' in data &&
            'distrito' in data &&
            'direccion' in data
          );
          setHasDeliveryCols(columnsExist);

          // Cargar datos personales
          setPersonalForm({
            nombre: data.nombre || '',
            apellido: data.apellido || '',
            email: data.email || user.email || '',
            telefono: data.telefono || ''
          });

          // Cargar datos de entrega si existen las columnas
          if (columnsExist) {
            setDeliveryForm({
              provincia: data.provincia || '',
              canton: data.canton || '',
              distrito: data.distrito || '',
              direccion: data.direccion || ''
            });
          }
        }
      } catch (err) {
        console.error("Error al cargar perfil en vista:", err);
        toast.error("No se pudieron cargar los datos de tu perfil.");
      } finally {
        setLoading(false);
      }
    }

    if (user && !authLoading) {
      loadProfileData();
    }
  }, [user, authLoading]);

  // Manejar envío de cambios en el perfil
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!personalForm.nombre.trim() || !personalForm.apellido.trim()) {
      toast.error("Nombre y Apellido son obligatorios.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (personalForm.email && !emailRegex.test(personalForm.email.trim())) {
      toast.error("Por favor, introduce un correo electrónico válido.");
      return;
    }

    setSaving(true);
    try {
      const profileData = {
        nombre: personalForm.nombre.trim(),
        apellido: personalForm.apellido.trim(),
        telefono: personalForm.telefono.trim(),
        email: personalForm.email.trim(),
      };

      // Si las columnas de entrega existen, incluirlas
      if (hasDeliveryCols) {
        profileData.provincia = deliveryForm.provincia;
        profileData.canton = deliveryForm.canton.trim();
        profileData.distrito = deliveryForm.distrito.trim();
        profileData.direccion = deliveryForm.direccion.trim();
      }

      await profileService.updateProfile(user.id, profileData);

      // Si cambió el correo en el formulario, intentar sincronizar con Supabase Auth
      if (personalForm.email.trim() !== user.email) {
        const { error: authEmailError } = await supabase.auth.updateUser({
          email: personalForm.email.trim()
        });

        if (authEmailError) {
          console.error("Error actualizando email en auth:", authEmailError);
          toast.error(`Perfil guardado, pero no se pudo cambiar el correo de la cuenta: ${authEmailError.message}`);
        } else {
          toast.success("Se envió un correo de confirmación a tu nueva dirección de correo.");
        }
      }

      await refetchProfile();
      toast.success("Perfil actualizado correctamente");
    } catch (err) {
      console.error("Excepción al guardar perfil:", err);
      toast.error("No fue posible guardar los cambios");
    } finally {
      setSaving(false);
    }
  };

  // Validar fortaleza de contraseña
  const getPasswordStrength = (pass) => {
    if (!pass) return { label: '', color: '', width: '0%', strength: 0 };
    if (pass.length < 8) {
      return { label: 'Débil', color: 'bg-red-500', text: 'text-red-500', width: '33%', strength: 1 };
    }
    const hasUppercase = /[A-Z]/.test(pass);
    const hasNumber = /[0-9]/.test(pass);

    if (!hasUppercase || !hasNumber) {
      return { label: 'Media', color: 'bg-amber-500', text: 'text-amber-500', width: '66%', strength: 2 };
    }
    return { label: 'Fuerte', color: 'bg-green-500', text: 'text-green-500', width: '100%', strength: 3 };
  };

  const pwdStrength = getPasswordStrength(newPassword);

  // Manejar cambio de contraseña
  const handleChangePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Complete ambos campos de contraseña.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }

    if (pwdStrength.strength < 3) {
      toast.error("La contraseña debe ser Fuerte (mínimo 8 caracteres, 1 mayúscula y 1 número).");
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Contraseña actualizada correctamente");
      setIsPasswordModalOpen(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error("Excepción al actualizar contraseña:", err);
      toast.error("Ocurrió un error inesperado al cambiar la contraseña.");
    } finally {
      setUpdatingPassword(false);
    }
  };

  // Formatear fecha de registro
  const formatMemberSince = (dateString) => {
    if (!dateString) return 'No disponible';
    try {
      const d = new Date(dateString);
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (e) {
      return 'No disponible';
    }
  };

  // Provincias de Costa Rica
  const PROVINCIAS_CR = [
    "San José",
    "Alajuela",
    "Cartago",
    "Heredia",
    "Guanacaste",
    "Puntarenas",
    "Limón"
  ];

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-8 animate-pulse">
        {/* Banner o cabecera skeleton */}
        <div className="h-12 bg-gray-100 rounded-2xl w-1/4 mb-10"></div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-gray-50 border border-gray-100 rounded-3xl h-80 p-8 space-y-4">
            <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto"></div>
            <div className="h-6 bg-gray-200 rounded-xl w-3/4 mx-auto"></div>
            <div className="h-4 bg-gray-200 rounded-xl w-1/2 mx-auto"></div>
            <div className="h-10 bg-gray-200 rounded-xl w-full pt-4"></div>
          </div>
          <div className="lg:col-span-2 bg-gray-50 border border-gray-100 rounded-3xl h-[500px] p-8 space-y-6">
            <div className="h-8 bg-gray-200 rounded-xl w-1/3"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="h-12 bg-gray-200 rounded-xl"></div>
              <div className="h-12 bg-gray-200 rounded-xl"></div>
              <div className="h-12 bg-gray-200 rounded-xl"></div>
              <div className="h-12 bg-gray-200 rounded-xl"></div>
            </div>
            <div className="h-8 bg-gray-200 rounded-xl w-1/3 pt-6"></div>
            <div className="h-24 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={motionVariants.fadeIn}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 font-sans"
    >
      <div className="mb-10 text-center lg:text-left">
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#4A4A4A] mb-2">
          Mi Perfil
        </h1>
        <p className="text-sm text-[#6B6B6B]">
          Gestiona tus datos personales, direcciones de entrega y seguridad de tu cuenta.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Columna Izquierda: Información de Cuenta y Botones de Acción */}
        <div className="bg-white border border-[#FFE7F0] p-6 rounded-3xl shadow-sm text-center space-y-6 relative overflow-hidden">
          {/* Glow de fondo */}
          <div className="absolute -right-20 -bottom-20 w-40 h-40 bg-[#FFE7F0] rounded-full blur-3xl opacity-50 pointer-events-none"></div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="w-20 h-20 bg-[#FFE7F0] rounded-full flex items-center justify-center mb-4 text-[#FF4F8B]">
              <FaUser className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-serif font-bold text-[#4A4A4A]">
              {personalForm.nombre} {personalForm.apellido}
            </h2>
            <p className="text-xs bg-[#FFE7F0] text-[#FF4F8B] font-semibold px-3 py-1 rounded-full mt-2 inline-block uppercase tracking-wider">
              {profile?.rol === 'administrador' ? 'Administrador' : 'Cliente'}
            </p>
          </div>

          <div className="border-t border-[#FFE7F0] pt-6 text-left space-y-4 text-sm relative z-10">
            <h3 className="font-serif font-bold text-[#4A4A4A] text-base mb-2">
              Detalles de la Cuenta
            </h3>
            
            <div className="flex items-center gap-3 text-gray-600">
              <FaEnvelope className="text-gray-400 w-4 h-4 shrink-0" />
              <div className="overflow-hidden">
                <p className="text-[10px] uppercase font-bold text-gray-400">Correo Electrónico</p>
                <p className="truncate text-xs md:text-sm">{user?.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-gray-600">
              <FaCalendarAlt className="text-gray-400 w-4 h-4 shrink-0" />
              <div>
                <p className="text-[10px] uppercase font-bold text-gray-400">Miembro desde</p>
                <p className="text-xs md:text-sm">{formatMemberSince(user?.created_at)}</p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#FFE7F0] space-y-3 relative z-10">
            <button
              onClick={() => setIsPasswordModalOpen(true)}
              className="w-full py-3 px-4 rounded-xl border border-[#FF4F8B] text-[#FF4F8B] text-xs font-bold hover:bg-[#FFE7F0]/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <FaLock />
              <span>Cambiar Contraseña</span>
            </button>
          </div>
        </div>

        {/* Columna Derecha: Formulario de Datos Personales y de Entrega */}
        <form onSubmit={handleSaveProfile} className="lg:col-span-2 space-y-8">
          
          {/* Tarjeta de Datos Personales */}
          <div className="bg-white border border-[#FFE7F0] p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
            <h2 className="text-xl font-serif font-bold text-[#4A4A4A] border-b border-[#FFE7F0] pb-3 flex items-center gap-2">
              <FaShieldAlt className="text-[#FF4F8B] text-lg" />
              <span>Datos Personales</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Nombre */}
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
                    required
                    value={personalForm.nombre}
                    onChange={(e) => setPersonalForm(prev => ({ ...prev, nombre: e.target.value }))}
                    placeholder="Escribe tu nombre"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                    disabled={saving}
                  />
                </div>
              </div>

              {/* Apellido */}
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
                    required
                    value={personalForm.apellido}
                    onChange={(e) => setPersonalForm(prev => ({ ...prev, apellido: e.target.value }))}
                    placeholder="Escribe tu apellido"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                    disabled={saving}
                  />
                </div>
              </div>

              {/* Correo Electrónico */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Correo Electrónico *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <FaEnvelope className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={personalForm.email}
                    onChange={(e) => setPersonalForm(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="ejemplo@correo.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                    disabled={saving}
                  />
                </div>
              </div>

              {/* Teléfono */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Teléfono (WhatsApp)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                    <FaPhone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    value={personalForm.telefono}
                    onChange={(e) => setPersonalForm(prev => ({ ...prev, telefono: e.target.value }))}
                    placeholder="Ej. 8888-8888"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                    disabled={saving}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tarjeta de Datos de Entrega */}
          <div className="bg-white border border-[#FFE7F0] p-6 md:p-8 rounded-3xl shadow-sm space-y-6">
            <h2 className="text-xl font-serif font-bold text-[#4A4A4A] border-b border-[#FFE7F0] pb-3 flex items-center gap-2">
              <FaMapMarkerAlt className="text-[#FF4F8B] text-lg" />
              <span>Dirección de Entrega predeterminada</span>
            </h2>

            {!hasDeliveryCols ? (
              /* Fallback seguro si faltan columnas en la DB */
              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 flex items-start gap-3">
                <FaExclamationTriangle className="text-amber-500 w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-amber-800">Campos no disponibles</h4>
                  <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                    Las columnas de dirección de entrega predeterminada no están configuradas en la base de datos de perfiles de esta instalación. Las compras utilizarán la dirección del checkout manualmente.
                  </p>
                </div>
              </div>
            ) : (
              /* Renderizado de campos si existen en DB */
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* Provincia */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Provincia
                    </label>
                    <select
                      value={deliveryForm.provincia}
                      onChange={(e) => setDeliveryForm(prev => ({ ...prev, provincia: e.target.value }))}
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                      disabled={saving}
                    >
                      <option value="">Seleccionar...</option>
                      {PROVINCIAS_CR.map(prov => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  {/* Cantón */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Cantón
                    </label>
                    <input
                      type="text"
                      value={deliveryForm.canton}
                      onChange={(e) => setDeliveryForm(prev => ({ ...prev, canton: e.target.value }))}
                      placeholder="Ej. Cañas"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                      disabled={saving}
                    />
                  </div>

                  {/* Distrito */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Distrito
                    </label>
                    <input
                      type="text"
                      value={deliveryForm.distrito}
                      onChange={(e) => setDeliveryForm(prev => ({ ...prev, distrito: e.target.value }))}
                      placeholder="Ej. Cañas"
                      className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                      disabled={saving}
                    />
                  </div>
                </div>

                {/* Dirección Exacta */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Dirección Exacta
                  </label>
                  <textarea
                    rows="3"
                    value={deliveryForm.direccion}
                    onChange={(e) => setDeliveryForm(prev => ({ ...prev, direccion: e.target.value }))}
                    placeholder="Ej. 100m norte del Templo Católico, casa color rosado"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white resize-none font-sans"
                    disabled={saving}
                  ></textarea>
                </div>
              </div>
            )}
          </div>

          {/* Botón Guardar Cambios del Perfil */}
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="primary"
              className="py-3.5 px-8 flex items-center gap-2"
              disabled={saving}
            >
              {saving ? <FaSpinner className="animate-spin text-xs" /> : <FaSave className="text-xs" />}
              <span>{saving ? "Guardando Cambios..." : "Guardar Cambios"}</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Modal Cambio de Contraseña */}
      <AnimatePresence>
        {isPasswordModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !updatingPassword && setIsPasswordModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-xs"
            ></motion.div>

            {/* Modal Content */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-[#FFE7F0] rounded-3xl max-w-md w-full p-6 md:p-8 shadow-xl relative z-10 space-y-6 text-left"
            >
              <div className="flex justify-between items-center border-b border-[#FFE7F0] pb-3">
                <h3 className="text-lg font-serif font-bold text-[#4A4A4A] flex items-center gap-2">
                  <FaLock className="text-[#FF4F8B]" />
                  <span>Cambiar Contraseña</span>
                </h3>
                <button
                  onClick={() => setIsPasswordModalOpen(false)}
                  disabled={updatingPassword}
                  className="text-gray-400 hover:text-gray-600 cursor-pointer disabled:opacity-50"
                >
                  <FaTimes className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleChangePasswordSubmit} className="space-y-4">
                {/* Nueva Contraseña */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Nueva Contraseña
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                      <FaLock className="w-4 h-4" />
                    </span>
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      placeholder="Mínimo 8 caracteres"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                      disabled={updatingPassword}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showNewPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Indicador de Fortaleza */}
                  {newPassword && (
                    <div className="mt-2.5 space-y-1.5">
                      <div className="flex justify-between items-center text-xs font-semibold">
                        <span className="text-gray-500">Fortaleza:</span>
                        <span className={pwdStrength.text}>{pwdStrength.label}</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${pwdStrength.color} transition-all duration-300`}
                          style={{ width: pwdStrength.width }}
                        ></div>
                      </div>
                      <ul className="text-[10px] text-gray-400 space-y-0.5 list-disc pl-4 pt-1">
                        <li className={newPassword.length >= 8 ? "text-green-500" : ""}>✓ Mínimo 8 caracteres</li>
                        <li className={/[A-Z]/.test(newPassword) ? "text-green-500" : ""}>✓ Al menos una letra mayúscula</li>
                        <li className={/[0-9]/.test(newPassword) ? "text-green-500" : ""}>✓ Al menos un número</li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* Confirmar Contraseña */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                    Confirmar Contraseña
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400">
                      <FaLock className="w-4 h-4" />
                    </span>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      placeholder="Confirma la contraseña"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                      disabled={updatingPassword}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                      {showConfirmPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="pt-4">
                  <Button
                    type="submit"
                    variant="primary"
                    className="w-full py-3 flex items-center justify-center gap-2"
                    disabled={updatingPassword || pwdStrength.strength < 3}
                  >
                    {updatingPassword && <FaSpinner className="animate-spin text-xs" />}
                    <span>{updatingPassword ? "Actualizando..." : "Actualizar Contraseña"}</span>
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
