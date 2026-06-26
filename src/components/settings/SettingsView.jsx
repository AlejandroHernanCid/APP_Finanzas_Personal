import React from 'react';

export default function SettingsView({ onResetData, isDarkMode, onToggleDarkMode }) {
  return (
    <div className="w-full max-w-2xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-8 pb-24">
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface mb-6 uppercase tracking-tight font-black">
        AJUSTES
      </h1>

      <div className="flex flex-col gap-6">
        {/* Sección de Preferencias de UI */}
        <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high">
          <h2 className="text-headline-sm font-headline-sm text-on-surface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">palette</span>
            Preferencias de Interfaz
          </h2>

          <div className="flex items-center justify-between py-3">
            <div>
              <h3 className="text-label-md font-bold text-on-surface">Modo Oscuro</h3>
              <p className="text-xs text-on-surface-variant">Alterna entre tema claro y oscuro</p>
            </div>
            <button
              onClick={onToggleDarkMode}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                isDarkMode ? 'bg-primary' : 'bg-outline-variant'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
                  isDarkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Sección de Datos de la App */}
        <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high">
          <h2 className="text-headline-sm font-headline-sm text-on-surface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-secondary-container">database</span>
            Gestión de Datos
          </h2>

          <div className="flex items-center justify-between py-3">
            <div>
              <h3 className="text-label-md font-bold text-on-surface">Restablecer Datos Simulados</h3>
              <p className="text-xs text-on-surface-variant">Vuelve a cargar los datos originales de la UI</p>
            </div>
            <button
              onClick={onResetData}
              className="bg-error-container text-on-error-container hover:bg-error hover:text-on-error border border-error/20 px-4 py-2 rounded-lg text-label-sm font-bold transition-all duration-200"
            >
              Restablecer
            </button>
          </div>
        </section>

        {/* Sección Acerca de */}
        <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high text-center">
          <p className="text-xs text-outline font-medium">Financial Serenity v1.0.0 (React Migration)</p>
          <p className="text-[10px] text-outline-variant mt-1">Conectividad con Supabase planificada para la Fase 2</p>
        </section>
      </div>
    </div>
  );
}
