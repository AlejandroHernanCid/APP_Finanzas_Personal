import React, { useState, useEffect } from 'react';

export default function BalanceCircle({ balance = 580487.00, onUpdateBalance }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(balance.toString());

  useEffect(() => {
    setEditValue(balance.toString());
  }, [balance]);

  // Format currency
  const formattedBalance = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(balance);

  const handleSave = (e) => {
    e.preventDefault();
    const parsed = parseFloat(editValue);
    if (!isNaN(parsed) && parsed >= 0) {
      if (onUpdateBalance) {
        onUpdateBalance(parsed);
      }
      setIsEditing(false);
    }
  };

  return (
    <section className="flex flex-col items-center justify-center pt-4">
      <div className="relative w-64 h-64 md:w-80 md:h-80 flex flex-col items-center justify-center rounded-full bg-surface-container-lowest shadow-[0_12px_32px_rgba(15,23,42,0.1)] border border-surface-container border-opacity-50 z-10 hover:scale-[1.01] transition-transform duration-300">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-fixed to-surface-container-lowest opacity-20 pointer-events-none"></div>
        <span className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-2 z-10">
          Balance Bancario
        </span>
        
        {isEditing ? (
          <form onSubmit={handleSave} className="flex items-center gap-1.5 z-20">
            <input
              type="number"
              step="0.01"
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onBlur={handleSave}
              className="text-headline-sm md:text-headline-md font-bold text-primary bg-surface-container-low border border-primary/30 rounded-lg px-3 py-1 text-center outline-none focus:ring-1 focus:ring-primary focus:border-primary max-w-[160px] md:max-w-[200px]"
            />
            <button 
              type="submit" 
              className="bg-primary text-on-primary p-1 rounded-full hover:bg-on-primary-fixed-variant transition-colors flex items-center justify-center shadow-sm"
              onMouseDown={(e) => e.preventDefault()} // prevent blur trigger before submit
            >
              <span className="material-symbols-outlined text-[18px]">check</span>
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

        <div className="mt-4 flex items-center gap-2 bg-surface-container-lowest px-4 py-1.5 rounded-full shadow-sm text-tertiary-container border border-surface-container-high z-10">
          <span className="material-symbols-outlined text-[18px] text-primary">trending_up</span>
          <span className="text-label-sm font-label-sm">+2.4% este mes</span>
        </div>
      </div>
    </section>
  );
}
