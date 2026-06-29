import React, { useState } from 'react';

export default function SettingsView({
  onResetData,
  isDarkMode,
  onToggleDarkMode,
  user,
  onSignOut,
  onDeleteAccount,
  shares = { sent: [], received: [] },
  onInvitePartner,
  onAcceptShare,
  onDeleteShare
}) {
  const [partnerEmail, setPartnerEmail] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [showDeleteAccountConfirm, setShowDeleteAccountConfirm] = useState(false);
  const [showStopShareConfirm, setShowStopShareConfirm] = useState(false);
  const [showInviteConfirm, setShowInviteConfirm] = useState(false);

  const handleInviteSubmit = (e) => {
    e.preventDefault();
    if (!partnerEmail) return;
    setInviteError('');
    setInviteSuccess(false);

    if (partnerEmail.toLowerCase() === user.email.toLowerCase()) {
      setInviteError('No puedes invitarte a ti mismo.');
      return;
    }

    // Show confirmation popup instead of sending directly
    setShowInviteConfirm(true);
  };

  const confirmInvite = async () => {
    setShowInviteConfirm(false);
    const res = await onInvitePartner(partnerEmail);
    if (res.success) {
      setInviteSuccess(true);
      setPartnerEmail('');
    } else {
      setInviteError('Error al enviar la invitación. Asegúrate de que el correo sea válido o no esté invitado ya.');
    }
  };

  // Check if sharing is active
  const activeShare =
    shares.sent.find(s => s.status === 'accepted') ||
    shares.received.find(s => s.status === 'accepted');

  const pendingSent = shares.sent.filter(s => s.status === 'pending');
  const pendingReceived = shares.received.filter(s => s.status === 'pending');

  return (
    <div className="w-full max-w-2xl mx-auto px-container-padding-mobile md:px-container-padding-desktop py-8 pb-24">
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface mb-6 uppercase tracking-tight font-black">
        AJUSTES
      </h1>

      <div className="flex flex-col gap-6">
        {/* Sección de Cuenta del Usuario */}
        {user && (
          <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high animate-fade-in">
            <h2 className="text-headline-sm font-headline-sm text-on-surface mb-4 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">account_circle</span>
              Cuenta de Usuario
            </h2>

            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center border-b border-surface-container-high pb-3">
                <div>
                  <h3 className="text-label-md font-bold text-on-surface">Correo Electrónico</h3>
                  <p className="text-xs text-on-surface-variant">{user.email}</p>
                </div>
                <span className="text-xs bg-primary/10 text-primary font-bold px-2.5 py-1 rounded-full uppercase">
                  {user.app_metadata?.provider || 'correo'}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div>
                  <h3 className="text-label-md font-bold text-on-surface">Sesión Activa</h3>
                  <p className="text-xs text-on-surface-variant">La sesión persistirá automáticamente</p>
                </div>
                <button
                  onClick={onSignOut}
                  className="bg-error text-white hover:bg-error/90 px-4 py-2 rounded-lg text-label-sm font-bold transition-all duration-200 cursor-pointer active:scale-[0.98]"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </section>
        )}

        {/* Compartir Cuenta (Parejas) */}
        <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high">
          <h2 className="text-headline-sm font-headline-sm text-on-surface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">group</span>
            Compartir Cuenta
          </h2>
          <p className="text-xs text-on-surface-variant mb-1">
            Comparte tus gastos e ingresos en tiempo real. Al aceptar una invitación, ambas cuentas verán y editarán los mismos datos.
          </p>
          <p className="text-xs text-on-surface-variant mb-4 flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-outline">info</span>
            La persona invitada debe tener una cuenta creada previamente en True Balance.
          </p>

          {activeShare ? (
            <div className="p-4 bg-primary-container/20 border border-primary/20 rounded-xl mb-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <span className="material-symbols-outlined text-primary text-[28px] shrink-0">people</span>
                  <div>
                    <h3 className="text-label-md font-bold text-on-surface">Cuenta compartida activa</h3>
                    <p className="text-xs text-on-surface-variant">
                      {activeShare.owner_id === user.id
                        ? `Compartiendo con: ${activeShare.partner_email}`
                        : `Conectado a la cuenta de: ${activeShare.partner_email === user.email ? 'Dueño' : activeShare.partner_email}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowStopShareConfirm(true)}
                  className="bg-error-container text-on-error-container hover:bg-error hover:text-white px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-center"
                >
                  Dejar de compartir
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Formulario de invitación */}
              <form onSubmit={handleInviteSubmit} className="flex flex-col gap-2">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Invitar a tu pareja</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    required
                    placeholder="pareja@ejemplo.com"
                    value={partnerEmail}
                    onChange={(e) => setPartnerEmail(e.target.value)}
                    className="flex-1 bg-surface border border-outline-variant rounded-lg px-4 py-2.5 text-body-md text-on-surface focus:border-primary outline-none transition-colors w-full"
                  />
                  <button
                    type="submit"
                    className="bg-primary text-on-primary hover:bg-on-primary-fixed-variant px-5 py-2.5 rounded-lg text-label-sm font-bold transition-all cursor-pointer whitespace-nowrap"
                  >
                    Enviar Invitación
                  </button>
                </div>
                {inviteError && (
                  <p className="text-xs text-error mt-1">{inviteError}</p>
                )}
                {inviteSuccess && (
                  <p className="text-xs text-primary mt-1 font-medium">¡Invitación enviada correctamente!</p>
                )}
              </form>

              {/* Invitaciones Recibidas (Pendientes) */}
              {pendingReceived.length > 0 && (
                <div className="mt-2 border-t border-outline-variant/20 pt-4">
                  <h3 className="text-label-md font-bold text-on-surface mb-2">Invitaciones recibidas</h3>
                  <div className="flex flex-col gap-2">
                    {pendingReceived.map(inv => (
                      <div key={inv.id} className="flex justify-between items-center p-3 bg-surface-container rounded-lg border border-surface-container-high">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-primary text-[20px]">mail</span>
                          <span className="text-xs text-on-surface font-medium">Invitación para compartir cuenta</span>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onAcceptShare(inv.id)}
                            className="bg-primary text-on-primary hover:bg-on-primary-fixed-variant px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                          >
                            Aceptar
                          </button>
                          <button
                            onClick={() => onDeleteShare(inv.id)}
                            className="bg-surface-container-high text-on-surface hover:bg-surface-container-highest px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                          >
                            Rechazar
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Invitaciones Enviadas (Pendientes) */}
              {pendingSent.length > 0 && (
                <div className="mt-2 border-t border-outline-variant/20 pt-4">
                  <h3 className="text-label-md font-bold text-on-surface mb-2">Invitaciones enviadas pendientes</h3>
                  <div className="flex flex-col gap-2">
                    {pendingSent.map(inv => (
                      <div key={inv.id} className="flex justify-between items-center p-3 bg-surface-container rounded-lg border border-surface-container-high">
                        <div className="flex flex-col">
                          <span className="text-xs text-on-surface font-medium">{inv.partner_email}</span>
                          <span className="text-[10px] text-outline">Esperando respuesta...</span>
                        </div>
                        <button
                          onClick={() => onDeleteShare(inv.id)}
                          className="bg-surface-container-high text-on-surface hover:bg-error hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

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
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none ${isDarkMode ? 'bg-primary' : 'bg-outline-variant'
                }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${isDarkMode ? 'translate-x-6' : 'translate-x-1'
                  }`}
              />
            </button>
          </div>
        </section>

        {/* Zona de peligro - Borrar cuenta */}
        <section className="bg-surface ambient-shadow rounded-xl p-5 border border-error/30">
          <h2 className="text-headline-sm font-headline-sm text-error mb-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-error">warning</span>
            Zona de Peligro
          </h2>
          <p className="text-xs text-on-surface-variant mb-4">
            Al eliminar tu cuenta, todos tus datos se borrarán permanentemente y no podrán recuperarse.
          </p>
          <button
            onClick={() => setShowDeleteAccountConfirm(true)}
            className="w-full bg-error/10 text-error hover:bg-error hover:text-white border border-error/30 px-4 py-2.5 rounded-lg text-label-sm font-bold transition-all duration-200 cursor-pointer active:scale-[0.98]"
          >
            Eliminar Cuenta Permanentemente
          </button>
        </section>

        {/* Sección Acerca de */}
        <section className="text-center py-4">
          <p className="text-xs text-outline font-medium">True Balance v1.1.0</p>
          <p className="text-[10px] text-outline-variant mt-1">Conectado a la base de datos en tiempo real de Supabase</p>
        </section>
      </div>

      {/* Popup de confirmación de borrado de cuenta */}
      {showDeleteAccountConfirm && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-error/20">
            <div className="flex items-center gap-3 text-error mb-4">
              <span className="material-symbols-outlined text-[32px]">delete_forever</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Eliminar Cuenta</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-2">
              Esta acción es <strong className="text-error">irreversible</strong>. Se eliminarán permanentemente:
            </p>
            <ul className="text-body-sm text-on-surface-variant mb-6 list-disc list-inside space-y-1">
              <li>Tu saldo bancario</li>
              <li>Todas tus categorías de gastos</li>
              <li>Todos tus ingresos</li>
              <li>Cuentas compartidas</li>
              <li>Tu cuenta de usuario</li>
            </ul>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowDeleteAccountConfirm(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setShowDeleteAccountConfirm(false);
                  onDeleteAccount();
                }}
                className="px-4 py-2 rounded-lg bg-error text-white hover:bg-error/80 text-label-md font-bold transition-colors cursor-pointer"
              >
                Sí, Eliminar Todo
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popup de confirmación de dejar de compartir */}
      {showStopShareConfirm && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high">
            <div className="flex items-center gap-3 mb-4">
              <span className="material-symbols-outlined text-[32px] text-error">group_remove</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Dejar de Compartir</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que quieres dejar de compartir la cuenta? Cada usuario volverá a ver únicamente sus propios datos.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowStopShareConfirm(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  setShowStopShareConfirm(false);
                  onDeleteShare(activeShare.id);
                }}
                className="px-4 py-2 rounded-lg bg-error text-white hover:bg-error/80 text-label-md font-bold transition-colors cursor-pointer"
              >
                Sí, Dejar de Compartir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Popup de confirmación de correo de invitación */}
      {showInviteConfirm && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high">
            <div className="flex items-center gap-3 mb-4">
              <span className="material-symbols-outlined text-[32px] text-primary">mail</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Confirmar Invitación</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-2">
              Vas a enviar una invitación para compartir tu cuenta al siguiente correo:
            </p>
            <p className="text-body-lg font-bold text-on-surface bg-surface-container rounded-lg px-4 py-3 mb-6 text-center break-all">
              {partnerEmail}
            </p>
            <p className="text-body-sm text-on-surface-variant mb-6">
              ¿Es correcto este correo electrónico?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowInviteConfirm(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Corregir
              </button>
              <button
                onClick={confirmInvite}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-on-primary-fixed-variant text-label-md font-bold transition-colors cursor-pointer"
              >
                Sí, Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
