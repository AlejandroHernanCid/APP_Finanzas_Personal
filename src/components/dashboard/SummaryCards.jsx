import React from 'react';

export default function SummaryCards({ income = 8450.00, expenses = 2134.50, savings = 6315.50 }) {
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(value);
  };

  return (
    <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
      {/* Ingresos Totales */}
      <div className="bg-surface-container-lowest rounded-xl p-5 shadow-[0_4px_20px_rgba(15,23,42,0.05)] flex flex-col gap-1 border-l-4 border-primary hover:translate-y-[-2px] transition-transform duration-200">
        <div className="flex items-center gap-2 text-on-surface-variant mb-2">
          <span className="material-symbols-outlined text-[20px] text-primary">arrow_downward</span>
          <span className="text-label-md font-label-md">Ingresos Totales</span>
        </div>
        <span className="text-headline-md font-headline-md text-on-surface">{formatCurrency(income)}</span>
      </div>

      {/* Gastos Totales */}
      <div className="bg-surface-container-lowest rounded-xl p-5 shadow-[0_4px_20px_rgba(15,23,42,0.05)] flex flex-col gap-1 border-l-4 border-secondary-container hover:translate-y-[-2px] transition-transform duration-200">
        <div className="flex items-center gap-2 text-on-surface-variant mb-2">
          <span className="material-symbols-outlined text-[20px] text-secondary-container">arrow_upward</span>
          <span className="text-label-md font-label-md">Gastos Totales</span>
        </div>
        <span className="text-headline-md font-headline-md text-on-surface">{formatCurrency(expenses)}</span>
      </div>

      {/* Ahorro Total */}
      <div className="bg-surface-container-lowest rounded-xl p-5 shadow-[0_4px_20px_rgba(15,23,42,0.05)] flex flex-col gap-1 border-l-4 border-tertiary-container hover:translate-y-[-2px] transition-transform duration-200">
        <div className="flex items-center gap-2 text-on-surface-variant mb-2">
          <span className="material-symbols-outlined text-[20px] text-tertiary-container">account_balance_wallet</span>
          <span className="text-label-md font-label-md">Ahorro Total</span>
        </div>
        <span className="text-headline-md font-headline-md text-on-surface">{formatCurrency(savings)}</span>
      </div>
    </section>
  );
}
