import React, { useState, useEffect } from 'react';

export default function BalanceCard({ balance = 0.00, onUpdateBalance, income = 0.00, expenses = 0.00 }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(balance.toString());
  const [showConfirm, setShowConfirm] = useState(false);
  const [showBalance, setShowBalance] = useState(() => {
    try {
      const saved = localStorage.getItem('show_bank_balance');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const netChange = income - expenses;
  const prevBalance = balance - netChange;
  let percentChange = 0;
  if (prevBalance > 0) {
    percentChange = (netChange / prevBalance) * 100;
  } else if (prevBalance <= 0 && netChange > 0) {
    percentChange = 100;
  }

  const isPositive = percentChange > 0;
  const formattedPercent = Math.abs(percentChange).toFixed(1) + '%';

  useEffect(() => {
    setEditValue(balance.toString());
  }, [balance]);

  const toggleVisibility = () => {
    setShowBalance(prev => {
      const newVal = !prev;
      try {
        localStorage.setItem('show_bank_balance', JSON.stringify(newVal));
      } catch (e) {
        console.error(e);
      }
      return newVal;
    });
  };

  const formattedBalance = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(balance);

  const formatCurrencyEdit = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  const handleInitialSave = (e) => {
    e.preventDefault();
    const parsed = parseFloat(editValue);
    if (!isNaN(parsed) && parsed >= 0) {
      setShowConfirm(true);
    }
  };

  const confirmSave = () => {
    const parsed = parseFloat(editValue);
    if (onUpdateBalance) {
      onUpdateBalance(parsed);
    }
    setShowConfirm(false);
    setIsEditing(false);
  };

  const cancelSave = () => {
    setShowConfirm(false);
    setIsEditing(false);
    setEditValue(balance.toString());
  };

  return (
    <section className="w-full flex justify-center pt-4">
      {/* Blue premium card mimicking credit card/bank balance layout */}
      <div className="relative w-full max-w-sm rounded-2xl bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] text-white p-6 shadow-[0_12px_28px_rgba(37,99,235,0.25)] border border-blue-500/20 hover:scale-[1.01] transition-all duration-300 overflow-hidden flex flex-col justify-between min-h-[180px]">
        {/* Decorative background glows */}
        <div className="absolute top-[-30%] right-[-20%] w-48 h-48 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
        <div className="absolute bottom-[-20%] left-[-10%] w-36 h-36 rounded-full bg-blue-400/20 blur-2xl pointer-events-none"></div>

        {/* Top line: Title & Hide/Show button */}
        <div className="flex items-center justify-between z-10 w-full mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-blue-200">account_balance</span>
            <span className="text-label-md font-label-md text-blue-100 uppercase tracking-widest font-semibold">
              Saldo Bancario
            </span>
          </div>
          <button
            type="button"
            onClick={toggleVisibility}
            className="flex items-center justify-center p-1.5 rounded-full hover:bg-white/10 text-blue-100 hover:text-white transition-colors cursor-pointer"
            title={showBalance ? "Ocultar saldo" : "Mostrar saldo"}
          >
            <span className="material-symbols-outlined text-[20px] select-none">
              {showBalance ? 'visibility' : 'visibility_off'}
            </span>
          </button>
        </div>

        {/* Middle section: Balance display or edit form */}
        <div className="z-10 flex flex-col mb-4">
          {isEditing && !showConfirm ? (
            <form onSubmit={handleInitialSave} className="flex items-center gap-1.5">
              <div className="relative flex items-center bg-white rounded-lg px-3 py-1.5 max-w-[200px] md:max-w-[240px] border border-blue-300">
                <input
                  type="number"
                  step="0.01"
                  autoFocus
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="text-2xl md:text-3xl font-bold text-slate-800 bg-transparent w-full outline-none text-left"
                />
                <span className="text-slate-500 font-bold ml-1 text-xl md:text-2xl">€</span>
              </div>
              <button
                type="submit"
                className="bg-white text-blue-600 p-2 rounded-full hover:bg-blue-50 transition-colors flex items-center justify-center shadow-md cursor-pointer"
                onMouseDown={(e) => e.preventDefault()}
                title="Guardar"
              >
                <span className="material-symbols-outlined text-[20px] font-bold">check</span>
              </button>
              <button
                type="button"
                onClick={cancelSave}
                className="bg-white/20 text-white p-2 rounded-full hover:bg-white/30 transition-colors flex items-center justify-center shadow-md ml-1 cursor-pointer"
                title="Cancelar"
              >
                <span className="material-symbols-outlined text-[20px] font-bold">close</span>
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-start">
              <div
                className="flex items-center gap-2.5 cursor-pointer group/balance py-1 rounded-lg hover:bg-white/10 transition-colors -ml-1 px-1.5"
                onClick={() => setIsEditing(true)}
                title="Haz clic para editar"
              >
                <span className="text-4xl md:text-5xl text-white font-bold select-all tracking-tight leading-none">
                  {showBalance ? formattedBalance : '••••••'}
                </span>
                <span className="material-symbols-outlined text-white/60 group-hover/balance:text-white transition-colors text-[22px] select-none">
                  edit
                </span>
              </div>
              <span className="text-[10px] text-blue-200 mt-1.5 pointer-events-none select-none">
                (Toca para editar)
              </span>
            </div>
          )}
        </div>

        {/* Bottom line: Trend Indicator */}
        <div className="z-10 mt-auto flex items-center font-sans">
          {percentChange !== 0 ? (
            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs md:text-sm font-extrabold shadow-lg border text-white ${isPositive
              ? 'bg-emerald-500 border-emerald-400/30 shadow-emerald-500/30'
              : 'bg-rose-500 border-rose-400/30 shadow-rose-500/30'
              }`}>
              <span className="material-symbols-outlined text-[18px] leading-none font-bold">
                {isPositive ? 'trending_up' : 'trending_down'}
              </span>
              <span className="leading-none">
                {isPositive ? '+' : '-'}{formattedPercent} este mes
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-white/20 text-blue-50 px-3 py-1 rounded-full text-xs md:text-sm font-extrabold border border-white/10 shadow-sm">
              <span className="material-symbols-outlined text-[18px] leading-none">trending_flat</span>
              <span className="leading-none">Sin cambios este mes</span>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Dialog (Modal) */}
      {showConfirm && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high text-on-surface">
            <div className="flex items-center gap-3 text-primary mb-4">
              <span className="material-symbols-outlined text-[32px]">edit_note</span>
              <h3 className="font-bold text-headline-sm">Confirmar Edición</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que deseas establecer tu Saldo Bancario en <strong className="text-primary">{formatCurrencyEdit(parseFloat(editValue))}</strong>?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelSave}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={confirmSave}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary/90 text-on-primary text-label-md font-bold transition-colors cursor-pointer shadow-sm"
              >
                Sí, editar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
