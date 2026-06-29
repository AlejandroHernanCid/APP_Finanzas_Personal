import React, { useState, useEffect } from 'react';

export default function BalanceCircle({ balance = 0.00, onUpdateBalance, income = 0.00, expenses = 0.00 }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(balance.toString());
  const [showConfirm, setShowConfirm] = useState(false);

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

  // Format currency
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
    <section className="flex flex-col items-center justify-center pt-4">
      <div className="relative w-64 h-64 md:w-80 md:h-80 flex flex-col items-center justify-center rounded-full bg-surface-container-lowest shadow-[0_12px_32px_rgba(15,23,42,0.1)] border border-surface-container border-opacity-50 z-10 hover:scale-[1.01] transition-transform duration-300">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-fixed to-surface-container-lowest opacity-20 pointer-events-none"></div>
        <span className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-2 z-10">
          Saldo Bancario
        </span>
        
        {isEditing && !showConfirm ? (
          <form onSubmit={handleInitialSave} className="flex items-center gap-1.5 z-20">
            <input
              type="number"
              step="0.01"
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="text-headline-sm md:text-headline-md font-bold text-primary bg-surface-container-low border border-primary/30 rounded-lg px-3 py-1 text-center outline-none focus:ring-1 focus:ring-primary focus:border-primary max-w-[160px] md:max-w-[200px]"
            />
            <button 
              type="submit" 
              className="bg-primary text-on-primary p-1 rounded-full hover:bg-on-primary-fixed-variant transition-colors flex items-center justify-center shadow-sm"
              onMouseDown={(e) => e.preventDefault()}
            >
              <span className="material-symbols-outlined text-[18px]">check</span>
            </button>
            <button 
              type="button" 
              onClick={cancelSave}
              className="bg-surface-container-high text-on-surface-variant p-1 rounded-full hover:bg-surface-container transition-colors flex items-center justify-center shadow-sm ml-1"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </form>
        ) : (
          <div className="flex flex-col items-center">
            <div 
              className="flex items-center gap-1.5 cursor-pointer group/balance z-10 py-1 px-3 rounded-lg hover:bg-surface-container-low transition-colors" 
              onClick={() => setIsEditing(true)}
              title="Haz clic para editar"
            >
              <span className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-primary font-bold">
                {formattedBalance}
              </span>
              <span className="material-symbols-outlined text-outline/40 group-hover/balance:text-primary transition-colors text-[18px]">
                edit
              </span>
            </div>
            <span className="text-[10px] text-outline/50 flex items-center gap-0.5 mt-0.5 pointer-events-none select-none">
              (Toca para editar)
            </span>
          </div>
        )}

        {percentChange !== 0 ? (
          <div className={`mt-4 flex items-center gap-2 bg-surface-container-lowest px-4 py-1.5 rounded-full shadow-sm border border-surface-container-high z-10 ${
            isPositive ? 'text-primary' : 'text-error'
          }`}>
            <span className="material-symbols-outlined text-[18px]">
              {isPositive ? 'trending_up' : 'trending_down'}
            </span>
            <span className="text-label-sm font-label-sm">
              {isPositive ? '+' : '-'}{formattedPercent} este mes
            </span>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2 bg-surface-container-lowest px-4 py-1.5 rounded-full shadow-sm text-outline border border-surface-container-high z-10">
            <span className="material-symbols-outlined text-[18px]">trending_flat</span>
            <span className="text-label-sm font-label-sm">Sin cambios este mes</span>
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high">
            <div className="flex items-center gap-3 text-primary mb-4">
              <span className="material-symbols-outlined text-[32px]">edit_note</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Confirmar Edición</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que deseas establecer tu Saldo Bancario en <strong className="text-primary">{formatCurrencyEdit(parseFloat(editValue))}</strong>?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={cancelSave}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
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
