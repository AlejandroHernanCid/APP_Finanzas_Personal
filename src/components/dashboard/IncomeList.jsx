import React from 'react';

export default function IncomeList({ incomes }) {
  const defaultIncomes = [
    { id: 1, name: 'Sueldo Alex', description: 'Salario Mensual', amount: 4200.00, icon: 'work' },
    { id: 2, name: 'Sueldo Aroa', description: 'Salario Mensual', amount: 4250.00, icon: 'work' }
  ];

  const items = incomes || defaultIncomes;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  return (
    <section className="bg-surface-container-lowest rounded-xl p-6 shadow-[0_4px_20px_rgba(15,23,42,0.05)]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-headline-sm font-headline-sm text-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">arrow_downward</span>
          Ingresos
        </h2>
        <button className="text-primary text-label-sm font-label-sm hover:underline">Ver Todo</button>
      </div>
      <div className="flex flex-col gap-4">
        {items.map((inc) => (
          <div
            key={inc.id}
            className="flex justify-between items-center p-4 bg-surface rounded-lg border border-surface-container-high hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center">
                <span className="material-symbols-outlined">{inc.icon || 'work'}</span>
              </div>
              <div>
                <h3 className="text-label-md font-label-md text-on-surface">{inc.name}</h3>
                <p className="text-label-sm font-label-sm text-on-surface-variant">{inc.description}</p>
              </div>
            </div>
            <span className="text-body-md font-body-md text-primary font-medium">
              +{formatCurrency(inc.amount)}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
