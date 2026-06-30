import React, { useState } from 'react';

export default function ExpensesDonutChart({ categories = [], income = 0 }) {
  const [activeSegment, setActiveSegment] = useState(null);

  const totalAmount = categories.reduce((sum, c) => sum + c.amount, 0);

  let segments = [];

  if (totalAmount === 0) {
    segments = [
      {
        id: 'no-expenses',
        label: 'Sin Gastos',
        percentage: 0,
        amount: 0,
        color: 'var(--app-surface-container-highest)',
        strokeDash: '251.3 251.3',
        strokeOffset: '0',
        icon: 'payments',
        iconColorStyle: 'var(--app-outline)'
      }
    ];
  } else {
    const activeCategories = categories.filter(c => c.amount > 0);
    let accumulatedPercentage = 0;

    segments = activeCategories.map((c, index) => {
      const percentage = income > 0 ? Math.round((c.amount / income) * 100) : 0;

      const dashLength = (c.amount / totalAmount) * 251.3;
      const strokeDash = `${dashLength.toFixed(1)} 251.3`;

      const strokeOffset = - (accumulatedPercentage / 100) * 251.3;
      accumulatedPercentage += (c.amount / totalAmount) * 100;

      const colors = ['#fea619', '#004ac6', '#737686', '#ba1a1a', '#ffb95f', '#4caf50', '#9c27b0', '#00bcd4'];
      const color = colors[index % colors.length];

      return {
        id: c.id || index.toString(),
        label: c.name,
        percentage,
        amount: c.amount,
        color,
        strokeDash,
        strokeOffset: strokeOffset.toFixed(1),
        icon: c.icon,
        iconColorStyle: color
      };
    });
  }

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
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
      <p className="font-label-sm text-label-sm text-outline mb-6">Gastos en Tiempo Real</p>
      
      <div className="flex flex-col sm:flex-row items-center gap-8 md:gap-12">
        {/* Donut Chart SVG */}
        <div className="relative w-36 h-36 shrink-0 group animate-fade-in">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            {/* Background base circle */}
            <circle cx="50" cy="50" fill="none" r="40" stroke="var(--app-surface-container-low)" strokeWidth="16"></circle>
            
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
            <span className="font-label-sm text-label-sm text-outline uppercase tracking-wider text-center max-w-[80px] truncate">
              {activeSegment ? activeSegment.label : 'Total'}
            </span>
            <span className="font-body-md text-body-md font-bold text-on-surface transition-all duration-200">
              {activeSegment ? formatCurrency(activeSegment.amount) : formatCurrency(totalAmount)}
            </span>
            {activeSegment && activeSegment.id !== 'no-expenses' && (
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
                  <span className="material-symbols-outlined" style={{ fontSize: '20px', color: seg.iconColorStyle }}>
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

