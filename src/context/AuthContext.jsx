import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('perfiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error("Error cargando el perfil del usuario:", error);
        setProfile(null);
        return null;
      }
      setProfile(data);
      return data;
    } catch (err) {
      console.error("Excepción al buscar perfil:", err);
      setProfile(null);
      return null;
    }
  };

  useEffect(() => {
    // 1. Verificar sesión activa inicial
    const checkInitialSession = async () => {
      setLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          await fetchProfile(session.user.id);
        } else {
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error("Error verificando sesión inicial:", err);
      } finally {
        setLoading(false);
      }
    };

    checkInitialSession();

    // 2. Suscribirse a cambios de estado de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setLoading(true);
      if (session?.user) {
        setUser(session.user);
        await fetchProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      toast.success("Sesión cerrada correctamente.");
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
      toast.error("No fue posible cerrar la sesión.");
    }
  };

  const role = profile?.rol || null;
  const ADMIN_EMAIL = "flowerscrochet@gmail.com";

  const isAdmin =
    profile?.rol === "administrador" ||
    user?.email?.toLowerCase() === ADMIN_EMAIL;

  // Logs temporales para depuración requeridos
  console.log('Usuario:', user);
  console.log('Perfil:', profile);
  console.log('Rol:', role);
  console.log('Es administrador:', isAdmin);

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      role,
      isAdmin,
      loading,
      logout,
      refetchProfile: () => user && fetchProfile(user.id)
    }}>
      {children}
    </AuthContext.Provider>
  );
};
