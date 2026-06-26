import React from 'react';

export default function IncomeSourcesSummary({ sources }) {
  const defaultSources = [
    { id: 1, name: 'Sueldo Alex', amount: 2400.00, icon: 'work' },
    { id: 2, name: 'Sueldo Aroa', amount: 2100.00, icon: 'work' }
  ];

  const items = sources || defaultSources;

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  return (
    <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high hover:shadow-md transition-shadow">
      <h2 className="font-headline-sm text-headline-sm text-on-surface mb-4 uppercase tracking-wider">
        PRINCIPALES FUENTES DE INGRESO
      </h2>
      <div className="flex flex-col gap-4">
        {items.map((src, i) => (
          <React.Fragment key={src.id}>
            <div className="flex items-center justify-between py-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">{src.icon || 'work'}</span>
                </div>
                <span className="font-body-md text-body-md text-on-surface font-medium">{src.name}</span>
              </div>
              <span className="font-body-md text-body-md font-semibold text-on-surface">
                {formatCurrency(src.amount)}
              </span>
            </div>
            {i < items.length - 1 && <div className="w-full h-[1px] bg-surface-container-low"></div>}
          </React.Fragment>
        ))}
      </div>
    </section>
  );
}
