import React, { useState } from 'react';

export default function ExpensesDonutChart() {
  const [activeSegment, setActiveSegment] = useState(null);

  const totalAmount = 3420;

  const segments = [
    { id: 'salir', label: 'Salir', percentage: 45, amount: 1539, color: '#fea619', strokeDash: '113 251', strokeOffset: '0', icon: 'local_dining', iconColorClass: 'text-secondary-container' },
    { id: 'gasolina', label: 'Gasolina', percentage: 25, amount: 855, color: '#004ac6', strokeDash: '62 251', strokeOffset: '-113', icon: 'directions_car', iconColorClass: 'text-primary' },
    { id: 'otros', label: 'Otros', percentage: 15, amount: 513, color: '#737686', strokeDash: '37 251', strokeOffset: '-175', icon: 'payments', iconColorClass: 'text-outline' },
    { id: 'dazn', label: 'DAZN', percentage: 10, amount: 342, color: '#ba1a1a', strokeDash: '25 251', strokeOffset: '-212', icon: 'tv', iconColorClass: 'text-error' },
    { id: 'gimnasio', label: 'Gimnasio', percentage: 5, amount: 171, color: '#ffb95f', strokeDash: '12 251', strokeOffset: '-237', icon: 'fitness_center', iconColorClass: 'text-secondary-fixed-dim' }
  ];

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const handleMouseEnter = (id) => {
    setActiveSegment(segments.find(s => s.id === id));
  };

  const handleMouseLeave = () => {
    setActiveSegment(null);
  };

  return (
    <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high">
      <h2 className="font-headline-sm text-headline-sm text-on-surface mb-1">DESGLOSE DE GASTOS</h2>
      <p className="font-label-sm text-label-sm text-outline mb-6">Últimos 3 Meses</p>
      
      <div className="flex flex-col sm:flex-row items-center gap-8 md:gap-12">
        {/* Donut Chart SVG */}
        <div className="relative w-36 h-36 shrink-0 group">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background base circle */}
            <circle cx="50" cy="50" fill="none" r="40" stroke="#f2f3ff" strokeWidth="16"></circle>
            
            {/* Segments */}
            {segments.map((seg) => {
              const isHighlighted = activeSegment ? activeSegment.id === seg.id : false;
              return (
                <circle
                  key={seg.id}
                  className="donut-segment cursor-pointer"
                  cx="50"
                  cy="50"
                  r="40"
                  stroke={seg.color}
                  strokeDasharray={seg.strokeDash}
                  strokeDashoffset={seg.strokeOffset}
                  strokeWidth={isHighlighted ? 20 : 16}
                  onMouseEnter={() => handleMouseEnter(seg.id)}
                  onMouseLeave={handleMouseLeave}
                  style={{
                    transition: 'all 0.2s ease-in-out',
                    opacity: activeSegment && activeSegment.id !== seg.id ? 0.4 : 1
                  }}
                ></circle>
              );
            })}
          </svg>

          {/* Middle text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider">
              {activeSegment ? activeSegment.label : 'Total'}
            </span>
            <span className="font-body-md text-body-md font-bold text-on-surface transition-all duration-200">
              {activeSegment ? formatCurrency(activeSegment.amount) : formatCurrency(totalAmount)}
            </span>
            {activeSegment && (
              <span className="text-[10px] text-primary font-bold animate-pulse">
                {activeSegment.percentage}%
              </span>
            )}
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 w-full flex flex-col gap-3">
          {segments.map((seg) => {
            const isHighlighted = activeSegment ? activeSegment.id === seg.id : false;
            return (
              <div
                key={seg.id}
                onMouseEnter={() => handleMouseEnter(seg.id)}
                onMouseLeave={handleMouseLeave}
                className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                  isHighlighted ? 'bg-surface-container-low scale-[1.02]' : 'hover:bg-surface-container-low/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`material-symbols-outlined ${seg.iconColorClass}`} style={{ fontSize: '20px' }}>
                    {seg.icon}
                  </span>
                  <span className={`font-label-md text-label-md transition-colors ${isHighlighted ? 'text-primary font-bold' : 'text-on-surface-variant'}`}>
                    {seg.label}
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs text-outline font-medium">{formatCurrency(seg.amount)}</span>
                  <span className="font-label-md text-label-md font-semibold text-on-surface w-10 text-right">
                    {seg.percentage}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
