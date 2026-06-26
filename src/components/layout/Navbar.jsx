import React, { useState } from 'react';

export default function Navbar({ activeTab, setActiveTab }) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: '¡Buen trabajo! Has ahorrado un 40% este mes.', read: false },
    { id: 2, text: 'Tu sueldo de Alex ha sido registrado con éxito.', read: true },
    { id: 3, text: 'Alerta: El presupuesto de Salir está al 65%.', read: true }
  ]);

  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      {/* TopAppBar (Web/Desktop) */}
      <header className="hidden md:flex bg-surface dark:bg-surface w-full top-0 sticky shadow-sm justify-between items-center px-container-padding-desktop py-4 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-4">
          <img
            className="w-10 h-10 rounded-full object-cover border border-primary/20"
            alt="Foto de perfil del profesional"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCSNBicheIkOOEv2_XPgXqaLX0ws4Puvpo7X2dtw35pxwAFt-eOe3efsc9e8VLUu-2gVHvGsAKFiH7EeZE4qo49BozAGj0GmZy4WTn_4ww5HJ3-rrcTtsN76G6qhpYQfTLhRsKvN2LX-9AISe2hKLtbbB9YJD28nsL0hiDFcfdIjm7fkzP9i1MzeV93YFK-hkT38rtgQeqmY8IvevieVok2_Jw8W6UlRdv_ZAsO8Cqh5JZZ6iDJDuiN-Pz59hmUPD-SLRhl0y2kOB4j"
          />
          <h1 className="text-headline-md font-headline-md font-bold text-primary dark:text-primary-fixed-dim tracking-tight">
            Financial Serenity
          </h1>
        </div>

        <nav className="flex gap-8 items-center relative">
          <button
            onClick={() => setActiveTab('home')}
            className={`font-semibold transition-colors px-4 py-2 rounded-lg ${
              activeTab === 'home'
                ? 'text-primary bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            Inicio
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            className={`font-semibold transition-colors px-4 py-2 rounded-lg ${
              activeTab === 'reports'
                ? 'text-primary bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            Informes
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`font-semibold transition-colors px-4 py-2 rounded-lg ${
              activeTab === 'settings'
                ? 'text-primary bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low'
            }`}
          >
            Ajustes
          </button>

          {/* Botón Notificaciones */}
          <div className="relative">
            <button
              onClick={toggleNotifications}
              className="text-on-surface hover:bg-surface-container-low transition-colors p-2 rounded-full active:opacity-80 relative"
            >
              <span className="material-symbols-outlined block" style={{ fontVariationSettings: "'FILL' 1" }}>
                notifications
              </span>
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-error rounded-full ring-2 ring-surface"></span>
              )}
            </button>

            {/* Dropdown Notificaciones Desktop */}
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl z-50 p-4 animate-fade-in">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="font-bold text-on-surface text-label-md">Notificaciones</h3>
                  {unreadCount > 0 && (
                    <button onClick={markAllAsRead} className="text-primary text-[11px] font-semibold hover:underline">
                      Marcar todo como leído
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                  {notifications.map(n => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-lg border text-xs transition-colors ${
                        n.read
                          ? 'bg-surface border-surface-container-high text-on-surface-variant'
                          : 'bg-primary-fixed/20 border-primary-fixed-dim text-on-surface font-medium'
                      }`}
                    >
                      {n.text}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>
      </header>

      {/* TopAppBar (Mobile) */}
      <header className="md:hidden bg-surface dark:bg-surface w-full top-0 sticky shadow-sm flex justify-between items-center px-container-padding-mobile py-4 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          <img
            className="w-8 h-8 rounded-full object-cover border border-primary/20"
            alt="Foto de perfil del profesional móvil"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVet0B22JGhb2IMZXA12W8-cAwPxJKGVuR-9NP-6vqMfMF-tgow5aFEa9YM3vzQIv7ztopFpLd_WCmWL_yTIixyjsiNL8MLqqpsMg4dNBPyq75ltl4oSK2qWeR7_zB07kzHHTmkWZF-7dsLxIAyef9_53tvb0r17QksFgMV0hPPF_SCefCTkfG6FRNdCXjmv0V4pp7pxQMXdLciS0rKKjXNHuC_o-yxV2u6U9TshHT76naUwqd6v6GStmfyQmVypx-WxdFlTKiswhg"
          />
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary dark:text-primary-fixed-dim">
            Financial Serenity
          </h1>
        </div>

        {/* Botón Notificaciones Móvil */}
        <div className="relative">
          <button
            onClick={toggleNotifications}
            className="text-on-surface hover:bg-surface-container-low transition-colors p-2 rounded-full active:opacity-80 relative"
          >
            <span className="material-symbols-outlined block" style={{ fontVariationSettings: "'FILL' 0" }}>
              notifications
            </span>
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-error rounded-full ring-2 ring-surface"></span>
            )}
          </button>

          {/* Dropdown Notificaciones Móvil */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl z-50 p-4">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-on-surface text-label-md">Notificaciones</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} className="text-primary text-[11px] font-semibold hover:underline">
                    Marcar leído
                  </button>
                )}
              </div>
              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {notifications.map(n => (
                  <div
                    key={n.id}
                    className={`p-2 rounded-lg border text-[11px] ${
                      n.read
                        ? 'bg-surface border-surface-container-high text-on-surface-variant'
                        : 'bg-primary-fixed/20 border-primary-fixed-dim text-on-surface font-medium'
                    }`}
                  >
                    {n.text}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* BottomNavBar (Mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 py-3 pb-safe bg-surface-container-lowest shadow-[0_-4px_20px_rgba(15,23,42,0.05)] rounded-t-2xl border-t border-outline-variant/20">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center rounded-full px-5 py-1.5 active:scale-95 transition-all ${
            activeTab === 'home'
              ? 'bg-primary-container text-on-primary-container font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: activeTab === 'home' ? "'FILL' 1" : "'FILL' 0" }}
          >
            home
          </span>
          <span className="text-label-sm font-label-sm text-center mt-1">Inicio</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex flex-col items-center justify-center rounded-full px-5 py-1.5 active:scale-95 transition-all ${
            activeTab === 'reports'
              ? 'bg-primary-container text-on-primary-container font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: activeTab === 'reports' ? "'FILL' 1" : "'FILL' 0" }}
          >
            insights
          </span>
          <span className="text-label-sm font-label-sm text-center mt-1">Informes</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center rounded-full px-5 py-1.5 active:scale-95 transition-all ${
            activeTab === 'settings'
              ? 'bg-primary-container text-on-primary-container font-bold'
              : 'text-on-surface-variant hover:bg-surface-container-high'
          }`}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontVariationSettings: activeTab === 'settings' ? "'FILL' 1" : "'FILL' 0" }}
          >
            settings
          </span>
          <span className="text-label-sm font-label-sm text-center mt-1">Ajustes</span>
        </button>
      </nav>
    </>
  );
}
