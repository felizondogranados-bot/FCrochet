import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaLock, FaEye, FaEyeSlash, FaExclamationTriangle, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import { supabase } from '../lib/supabase';
import { Button } from '../components/ui/Button';
import { motionVariants } from '../styles/theme';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

export default function ResetPassword() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [redirectCounter, setRedirectCounter] = useState(5);

  const [isRecoverySession, setIsRecoverySession] = useState(false);
  const [checking, setChecking] = useState(true);

  // 1. Escuchar el evento PASSWORD_RECOVERY y verificar tokens en URL
  useEffect(() => {
    // Verificar si el hash contiene access_token para actuar de inmediato
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const hasRecoveryToken = hashParams.get('type') === 'recovery' || window.location.hash.includes('access_token=');

    if (hasRecoveryToken) {
      setIsRecoverySession(true);
      setChecking(false);
    }

    // Configurar escucha de estado de auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("[AUTH RESET] Evento detectado:", event);
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoverySession(true);
        setChecking(false);
      }
    });

    // Guardar timeout para detener la verificación si no se encuentra sesión de recuperación
    const timer = setTimeout(() => {
      setChecking(false);
    }, 1500);

    return () => {
      subscription?.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  // 2. Solo redirigir si existe sesión normal y NO es un flujo de recuperación
  useEffect(() => {
    if (!checking && !isRecoverySession && user) {
      console.log("[AUTH RESET] Redirección preventiva: Sesión normal activa y sin token de recuperación.");
      navigate('/');
    }
  }, [user, checking, isRecoverySession, navigate]);

  // 3. Manejar contador para redirección diferida a /login
  useEffect(() => {
    if (!success) return;
    if (redirectCounter <= 0) {
      navigate('/login');
      return;
    }
    const timer = setInterval(() => {
      setRedirectCounter((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [success, redirectCounter, navigate]);

  // 4. Validar fortaleza de contraseña en tiempo real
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

  const strengthInfo = getPasswordStrength(newPassword);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast.error("Complete todos los campos.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden.");
      return;
    }

    if (strengthInfo.strength < 3) {
      toast.error("La contraseña debe cumplir con los requisitos de seguridad (Fuerte).");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        toast.error(error.message);
        return;
      }

      toast.success("Contraseña actualizada con éxito.");
      setSuccess(true);
    } catch (err) {
      console.error("Error al actualizar la contraseña:", err);
      toast.error("Ocurrió un error al intentar actualizar la contraseña.");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-gray-500 font-sans">
        <FaSpinner className="animate-spin text-3xl text-[#FF4F8B] mb-4" />
        <p className="text-sm">Verificando enlace de recuperación...</p>
      </div>
    );
  }

  // Si no se detectó un flujo de recuperación
  if (!isRecoverySession) {
    return (
      <motion.div
        initial="hidden"
        animate="visible"
        variants={motionVariants.fadeIn}
        className="max-w-md mx-auto px-4 py-16 md:py-24"
      >
        <div className="bg-white border border-[#FFE7F0] p-8 rounded-3xl shadow-sm text-center font-sans">
          <FaExclamationTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#4A4A4A] mb-3">Enlace Inválido o Expirado</h2>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            Este enlace de recuperación ya expiró o no es válido. Por favor, solicita uno nuevo.
          </p>
          <Link to="/forgot-password">
            <Button variant="primary" className="w-full py-3">
              Solicitar nuevo enlace
            </Button>
          </Link>
          <div className="mt-4">
            <Link to="/login" className="text-xs text-[#FF4F8B] hover:underline font-semibold">
              Volver al inicio de sesión
            </Link>
          </div>
        </div>
      </motion.div>
    );
  }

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
            Nueva Contraseña
          </h1>
          <p className="text-xs text-[#6B6B6B] font-sans">
            Ingresa tu nueva contraseña y confírmala para actualizarla
          </p>
        </div>

        {success ? (
          <div className="space-y-6 font-sans relative z-10 text-center">
            <div className="bg-green-50 border border-green-100 rounded-2xl p-6">
              <FaCheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-base font-bold text-green-800 mb-2">
                Contraseña Actualizada
              </h3>
              <p className="text-sm text-green-700 leading-relaxed">
                Tu contraseña ha sido restablecida exitosamente.
              </p>
            </div>

            <p className="text-xs text-gray-500">
              Redirigiendo al inicio de sesión en <span className="font-bold text-[#FF4F8B]">{redirectCounter}</span> segundos...
            </p>

            <Link to="/login">
              <Button variant="primary" className="w-full py-3">
                Iniciar Sesión Ahora
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 font-sans relative z-10">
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
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 8 caracteres"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                </button>
              </div>

              {/* Indicador de Fortaleza */}
              {newPassword && (
                <div className="mt-2.5 space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-gray-500">Fortaleza:</span>
                    <span className={strengthInfo.text}>{strengthInfo.label}</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${strengthInfo.color} transition-all duration-300`}
                      style={{ width: strengthInfo.width }}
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
                  placeholder="Repite la contraseña"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 focus:border-[#FF4F8B] focus:outline-none text-sm transition-all bg-white"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <FaEyeSlash className="w-4 h-4" /> : <FaEye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-3.5 mt-4"
              disabled={loading || strengthInfo.strength < 3}
            >
              <span>{loading ? "Actualizando..." : "Restablecer Contraseña"}</span>
            </Button>
          </form>
        )}
      </div>
    </motion.div>
  );
}
