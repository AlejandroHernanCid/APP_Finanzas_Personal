import React, { useState } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function AuthView() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleManualAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;

        // Supabase behavior check: if email confirmation is enabled, they need to verify email
        if (data?.user && data?.session === null) {
          setSuccessMsg('¡Registro exitoso! Por favor, verifica tu correo electrónico para confirmar la cuenta.');
        } else {
          setSuccessMsg('¡Usuario registrado con éxito!');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      }
    } catch (err) {
      setErrorMsg(err.message || 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider) => {
    setErrorMsg('');
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
    } catch (err) {
      setErrorMsg(err.message || `No se pudo iniciar sesión con ${provider}`);
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-background px-4 relative overflow-hidden select-none">
      {/* Background gradients for premium glassmorphism feel */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary-container/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-surface/80 dark:bg-inverse-surface/10 backdrop-blur-xl border border-surface-container-high dark:border-outline-variant/10 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 transition-all duration-300">

        {/* Header Logo & Title */}
        <div className="text-center mb-4 sm:mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-3 overflow-hidden shadow-sm">
            <img 
              src="/logo-512.png" 
              alt="True Balance Logo" 
              className="w-full h-full object-cover"
            />
          </div>
          <h1 className="text-headline-md font-headline-md text-on-surface font-black tracking-tight uppercase">
            True Balance
          </h1>
          <p className="text-sm text-outline mt-1 font-medium">
            {isSignUp ? 'Crea tu cuenta gratis hoy mismo' : 'Inicia sesión para controlar tus finanzas'}
          </p>
        </div>

        {/* Status Messages */}
        {errorMsg && (
          <div className="bg-error-container/20 border border-error/20 text-error text-xs font-semibold px-4 py-3 rounded-xl mb-6 flex items-center gap-2 animate-fade-in">
            <span className="material-symbols-outlined text-sm font-bold">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-primary-fixed/20 border border-primary/20 text-primary text-xs font-semibold px-4 py-3 rounded-xl mb-6 flex items-center gap-2 animate-fade-in">
            <span className="material-symbols-outlined text-sm font-bold">check_circle</span>
            <span>{successMsg}</span>
          </div>
        )}

        {/* Manual Credentials Form */}
        <form onSubmit={handleManualAuth} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Correo Electrónico
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">
                mail
              </span>
              <input
                type="email"
                required
                placeholder="nombre@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-container-high dark:border-outline-variant/20 bg-surface/50 dark:bg-inverse-surface/30 text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm font-medium"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
              Contraseña
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-lg">
                lock
              </span>
              <input
                type="password"
                required
                placeholder="Mínimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-surface-container-high dark:border-outline-variant/20 bg-surface/50 dark:bg-inverse-surface/30 text-on-surface placeholder:text-outline/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-sm font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-container text-white py-3 rounded-xl font-bold transition-all duration-200 mt-2 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-primary/20 active:scale-[0.98]"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{isSignUp ? 'Registrarse' : 'Iniciar Sesión'}</span>
                <span className="material-symbols-outlined text-sm font-bold">arrow_forward</span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-3 sm:py-5 items-center">
          <div className="flex-grow border-t border-outline-variant/30"></div>
          <span className="flex-shrink mx-4 text-outline text-xs font-bold uppercase tracking-widest">O continúa con</span>
          <div className="flex-grow border-t border-outline-variant/30"></div>
        </div>

        {/* OAuth Buttons */}
        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => handleOAuthLogin('google')}
            className="flex items-center justify-center gap-2.5 border border-surface-container-high dark:border-outline-variant/20 hover:bg-surface-container-low dark:hover:bg-inverse-surface/30 bg-surface/40 py-3 rounded-xl font-bold text-xs text-on-surface transition-all duration-150 cursor-pointer active:scale-[0.98] w-full"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continuar con Google</span>
          </button>
        </div>

        {/* Footer Toggle Switch */}
        <div className="text-center mt-4 sm:mt-6">
          <p className="text-xs text-on-surface-variant font-medium">
            {isSignUp ? '¿Ya tienes una cuenta?' : '¿No tienes cuenta todavía?'}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className="text-primary font-bold ml-1.5 hover:underline cursor-pointer focus:outline-none"
            >
              {isSignUp ? 'Inicia Sesión' : 'Regístrate aquí'}
            </button>
          </p>
        </div>

      </div>
    </div>
  );
}
