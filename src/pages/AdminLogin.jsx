import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            console.error("Error al iniciar sesión:", error);
            alert(`Error al iniciar sesión: ${error.message}`);
            return;
        }

        navigate('/admin');
    };

    const handleRegisterAdmin = async () => {
        try {
            const { data, error } = await supabase.auth.signUp({
                email: 'felizondogranados@gmail.com',
                password: 'FlowersCrochet123*',
            });

            if (error) {
                alert(`Error al registrar en Auth: ${error.message}`);
                return;
            }

            const user = data.user;
            if (!user) {
                alert("No se recibió el objeto de usuario de Supabase Auth.");
                return;
            }

            const { error: profileError } = await supabase
                .from('perfiles')
                .insert({
                    id: user.id,
                    nombre: 'Feliz',
                    apellido: 'Ondogranados',
                    email: 'felizondogranados@gmail.com',
                    telefono: '88888888',
                    rol: 'administrador'
                });

            if (profileError) {
                alert(`Usuario creado en Auth, pero error al crear el perfil: ${profileError.message}`);
                return;
            }

            alert("¡Cuenta de Administrador e inserción en la tabla de perfiles realizadas exitosamente!");
        } catch (err) {
            alert(`Error: ${err.message}`);
        }
    };

    return (
        <div className="max-w-md mx-auto py-20 px-4">
            <h1 className="text-3xl font-bold mb-6 text-center">
                Acceso Administrador
            </h1>

            <form
                onSubmit={handleLogin}
                className="bg-white p-6 rounded-2xl shadow"
            >
                <input
                    type="email"
                    placeholder="Correo"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border p-3 rounded-lg mb-4"
                />

                <input
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border p-3 rounded-lg mb-4"
                />

                <button
                    type="submit"
                    className="w-full bg-pink-500 text-white py-3 rounded-lg cursor-pointer hover:bg-pink-600 transition-colors"
                >
                    Iniciar Sesión
                </button>

                <div className="mt-6 pt-4 border-t border-gray-100 text-center">
                    <button
                        type="button"
                        onClick={handleRegisterAdmin}
                        className="text-xs text-pink-500 hover:underline cursor-pointer"
                    >
                        [Inicializar Cuenta Administrador felizondogranados@gmail.com]
                    </button>
                </div>
            </form>
        </div>
    );
}