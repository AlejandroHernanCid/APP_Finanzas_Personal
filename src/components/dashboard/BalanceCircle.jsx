import React from 'react';

export default function BalanceCircle({ balance = 580487.00 }) {
  // Format currency
  const formattedBalance = new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR'
  }).format(balance);

  return (
    <section className="flex flex-col items-center justify-center pt-4">
      <div className="relative w-64 h-64 md:w-80 md:h-80 flex flex-col items-center justify-center rounded-full bg-surface-container-lowest shadow-[0_12px_32px_rgba(15,23,42,0.1)] border border-surface-container border-opacity-50 z-10 hover:scale-[1.02] transition-transform duration-300">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-primary-fixed to-surface-container-lowest opacity-20 pointer-events-none"></div>
        <span className="text-label-md font-label-md text-on-surface-variant uppercase tracking-widest mb-2">
          Balance Bancario
        </span>
        <span className="text-headline-lg-mobile md:text-headline-lg font-headline-lg-mobile md:font-headline-lg text-primary font-bold">
          {formattedBalance}
        </span>
        <div className="mt-4 flex items-center gap-2 bg-surface-container-lowest px-4 py-1.5 rounded-full shadow-sm text-tertiary-container border border-surface-container-high">
          <span className="material-symbols-outlined text-[18px] text-primary">trending_up</span>
          <span className="text-label-sm font-label-sm">+2.4% este mes</span>
        </div>
      </div>
    </section>
  );
}
