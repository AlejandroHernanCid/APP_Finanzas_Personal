import React from 'react';

export default function Navbar({ activeTab, setActiveTab, user, onSignOut, onRefresh, isRefreshing }) {


  return (
    <>
      {/* TopAppBar (Web/Desktop) */}
      <header className="hidden md:block bg-surface dark:bg-surface w-full top-0 sticky shadow-sm z-40 backdrop-blur-md bg-opacity-95">
        <div className="w-full max-w-5xl mx-auto flex justify-between items-center px-container-padding-desktop py-4">
          <div className="flex items-center gap-4">
            {user?.user_metadata?.avatar_url ? (
              <img
                className="w-10 h-10 rounded-full object-cover border border-primary/20"
                alt="Foto de perfil"
                src={user.user_metadata.avatar_url}
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-sm uppercase">
                {user?.email?.[0] || 'U'}
              </div>
            )}
            <div>
              <h1 className="text-headline-md font-headline-md font-bold text-primary dark:text-primary-fixed-dim tracking-tight leading-none">
                True Balance
              </h1>
              {user && (
                <span className="text-[10px] text-outline font-medium block mt-0.5">
                  {user.email}
                </span>
              )}
            </div>
          </div>

          <nav className="flex gap-4 lg:gap-6 items-center relative">
            <button
              onClick={() => setActiveTab('home')}
              className={`font-semibold transition-colors px-4 py-2 rounded-lg cursor-pointer ${activeTab === 'home'
                ? 'text-primary bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
            >
              Inicio
            </button>
            <button
              onClick={() => setActiveTab('reports')}
              className={`font-semibold transition-colors px-4 py-2 rounded-lg cursor-pointer ${activeTab === 'reports'
                ? 'text-primary bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
            >
              Informes
            </button>
            <button
              onClick={() => setActiveTab('shopping')}
              className={`font-semibold transition-colors px-4 py-2 rounded-lg flex items-center gap-1.5 cursor-pointer ${activeTab === 'shopping'
                ? 'text-primary bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
            >
              <span
                className="material-symbols-outlined text-[20px]"
                style={{ fontVariationSettings: activeTab === 'shopping' ? "'FILL' 1" : "'FILL' 0" }}
              >
                shopping_cart
              </span>
              Compras
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`font-semibold transition-colors px-4 py-2 rounded-lg cursor-pointer ${activeTab === 'settings'
                ? 'text-primary bg-surface-container-low'
                : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
            >
              Ajustes
            </button>



            {/* Botón Actualizar */}
            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                className={`text-on-surface hover:bg-primary/10 hover:text-primary transition-all duration-300 p-2 rounded-full active:scale-95 relative flex items-center justify-center cursor-pointer disabled:opacity-50 ${
                  isRefreshing ? 'text-primary' : ''
                }`}
                title="Actualizar Datos"
              >
                <span className={`material-symbols-outlined block ${isRefreshing ? 'animate-spin' : ''}`}>
                  refresh
                </span>
              </button>
            )}

            {/* Botón Cerrar Sesión */}
            {onSignOut && (
              <button
                onClick={onSignOut}
                className="text-on-surface hover:bg-error/15 hover:text-error transition-colors p-2 rounded-full active:opacity-80 relative flex items-center justify-center cursor-pointer"
                title="Cerrar Sesión"
              >
                <span className="material-symbols-outlined block">
                  logout
                </span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {/* TopAppBar (Mobile) */}
      <header className="md:hidden bg-surface dark:bg-surface w-full top-0 sticky shadow-sm flex justify-between items-center px-container-padding-mobile py-4 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-3">
          {user?.user_metadata?.avatar_url ? (
            <img
              className="w-8 h-8 rounded-full object-cover border border-primary/20"
              alt="Foto de perfil"
              src={user.user_metadata.avatar_url}
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center border border-primary/20 text-xs uppercase">
              {user?.email?.[0] || 'U'}
            </div>
          )}
          <h1 className="text-headline-sm font-headline-sm font-bold text-primary dark:text-primary-fixed-dim">
            True Balance
          </h1>
        </div>

        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className={`text-on-surface hover:bg-primary/10 hover:text-primary transition-all duration-300 p-2 rounded-full active:scale-95 relative flex items-center justify-center cursor-pointer disabled:opacity-50 ${
              isRefreshing ? 'text-primary' : ''
            }`}
            title="Actualizar Datos"
          >
            <span className={`material-symbols-outlined block text-[24px] ${isRefreshing ? 'animate-spin' : ''}`}>
              refresh
            </span>
          </button>
        )}
      </header>

      {/* BottomNavBar (Mobile) */}
      <nav className="md:hidden fixed bottom-4 left-3 right-3 sm:left-4 sm:right-4 max-w-md mx-auto z-50 flex justify-around items-center gap-1 px-1.5 sm:px-2.5 py-1.5 sm:py-2 bg-surface-container-lowest shadow-[0_4px_24px_rgba(15,23,42,0.12)] rounded-full border border-outline-variant/15">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center rounded-full px-1.5 sm:px-4 py-1.5 active:scale-95 transition-all cursor-pointer ${activeTab === 'home'
            ? 'bg-primary-container text-on-primary-container font-bold'
            : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
        >
          <span
            className="material-symbols-outlined text-[22px] sm:text-[24px]"
            style={{ fontVariationSettings: activeTab === 'home' ? "'FILL' 1" : "'FILL' 0" }}
          >
            home
          </span>
          <span className="text-[11px] sm:text-label-sm font-label-sm text-center mt-0.5 sm:mt-1 truncate max-w-full">Inicio</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center rounded-full px-1.5 sm:px-4 py-1.5 active:scale-95 transition-all cursor-pointer ${activeTab === 'reports'
            ? 'bg-primary-container text-on-primary-container font-bold'
            : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
        >
          <span
            className="material-symbols-outlined text-[22px] sm:text-[24px]"
            style={{ fontVariationSettings: activeTab === 'reports' ? "'FILL' 1" : "'FILL' 0" }}
          >
            insights
          </span>
          <span className="text-[11px] sm:text-label-sm font-label-sm text-center mt-0.5 sm:mt-1 truncate max-w-full">Informes</span>
        </button>

        <button
          onClick={() => setActiveTab('shopping')}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center rounded-full px-1.5 sm:px-4 py-1.5 active:scale-95 transition-all cursor-pointer ${activeTab === 'shopping'
            ? 'bg-primary-container text-on-primary-container font-bold'
            : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
        >
          <span
            className="material-symbols-outlined text-[22px] sm:text-[24px]"
            style={{ fontVariationSettings: activeTab === 'shopping' ? "'FILL' 1" : "'FILL' 0" }}
          >
            shopping_cart
          </span>
          <span className="text-[11px] sm:text-label-sm font-label-sm text-center mt-0.5 sm:mt-1 truncate max-w-full">Compras</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`flex-1 min-w-0 flex flex-col items-center justify-center rounded-full px-1.5 sm:px-4 py-1.5 active:scale-95 transition-all cursor-pointer ${activeTab === 'settings'
            ? 'bg-primary-container text-on-primary-container font-bold'
            : 'text-on-surface-variant hover:bg-surface-container-high'
            }`}
        >
          <span
            className="material-symbols-outlined text-[22px] sm:text-[24px]"
            style={{ fontVariationSettings: activeTab === 'settings' ? "'FILL' 1" : "'FILL' 0" }}
          >
            settings
          </span>
          <span className="text-[11px] sm:text-label-sm font-label-sm text-center mt-0.5 sm:mt-1 truncate max-w-full">Ajustes</span>
        </button>
      </nav>
    </>
  );
}
