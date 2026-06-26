import React, { useState } from 'react';

export default function BalanceLineChart({ balance = 58048.70 }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  // Mock data for the points to show tooltips
  const pointsData = {
    primary: [
      { cx: 10, cy: 100, label: 'Ingresos Julio', value: 4200.00 },
      { cx: 150, cy: 40, label: 'Ingresos Agosto', value: 8450.00 },
      { cx: 290, cy: 20, label: 'Ingresos Septiembre', value: 9200.00 }
    ],
    secondary: [
      { cx: 10, cy: 80, label: 'Gastos Julio', value: 2400.00 },
      { cx: 150, cy: 90, label: 'Gastos Agosto', value: 2134.50 },
      { cx: 290, cy: 60, label: 'Gastos Septiembre', value: 1850.00 }
    ]
  };

  return (
    <section className="bg-surface ambient-shadow rounded-xl p-5 relative mt-2 border border-surface-container-high">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="font-label-sm text-label-sm text-outline uppercase tracking-wider mb-1">
            BALANCE PERÍODO
          </h2>
          <p className="font-headline-md text-headline-md text-on-surface">
            {formatCurrency(balance)}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
            <span className="font-label-sm text-label-sm text-outline">Ingresos</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-secondary-container"></div>
            <span className="font-label-sm text-label-sm text-outline">Gastos</span>
          </div>
        </div>
      </div>

      {/* Area del Gráfico */}
      <div className="h-48 w-full relative">
        <svg className="line-chart-svg" preserveAspectRatio="none" viewBox="0 0 300 150">
          <defs>
            <linearGradient id="primaryGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#004ac6" stopOpacity="0.25"></stop>
              <stop offset="100%" stopColor="#004ac6" stopOpacity="0"></stop>
            </linearGradient>
          </defs>

          {/* Líneas de Guía */}
          <line className="grid-line" x1="0" x2="300" y1="20" y2="20"></line>
          <line className="grid-line" x1="0" x2="300" y1="70" y2="70"></line>
          <line className="grid-line" x1="0" x2="300" y1="120" y2="120"></line>

          {/* Área bajo la línea primaria */}
          <path className="chart-area-primary" d="M 10 100 L 150 40 L 290 20 L 290 120 L 10 120 Z"></path>

          {/* Línea Primaria (Ingresos) */}
          <path className="line-primary" d="M 10 100 L 150 40 L 290 20"></path>
          {pointsData.primary.map((pt, i) => (
            <circle
              key={`p-${i}`}
              className="chart-point-primary cursor-pointer hover:r-6 transition-all"
              cx={pt.cx}
              cy={pt.cy}
              r="4"
              onMouseEnter={() => setHoveredPoint({ ...pt, type: 'income' })}
              onMouseLeave={() => setHoveredPoint(null)}
            ></circle>
          ))}

          {/* Línea Secundaria (Gastos) */}
          <path className="line-secondary" d="M 10 80 L 150 90 L 290 60"></path>
          {pointsData.secondary.map((pt, i) => (
            <circle
              key={`s-${i}`}
              className="chart-point-secondary cursor-pointer hover:r-6 transition-all"
              cx={pt.cx}
              cy={pt.cy}
              r="4"
              onMouseEnter={() => setHoveredPoint({ ...pt, type: 'expense' })}
              onMouseLeave={() => setHoveredPoint(null)}
            ></circle>
          ))}

          {/* Etiquetas del Eje X */}
          <text className="chart-label" textAnchor="middle" x="10" y="145">
            JUL
          </text>
          <text className="chart-label" textAnchor="middle" x="150" y="145">
            AGO
          </text>
          <text className="chart-label" textAnchor="middle" x="290" y="145">
            SEP
          </text>
        </svg>

        {/* Tooltip Dinámico */}
        {hoveredPoint && (
          <div
            className="absolute bg-inverse-surface text-inverse-on-surface px-3 py-1.5 rounded-lg text-xs shadow-md pointer-events-none transition-all z-10 border border-outline-variant/20"
            style={{
              left: `${(hoveredPoint.cx / 300) * 85 + 5}%`,
              top: `${(hoveredPoint.cy / 150) * 75 - 10}%`,
              transform: 'translate(-50%, -100%)'
            }}
          >
            <div className="font-bold">{hoveredPoint.label}</div>
            <div>{formatCurrency(hoveredPoint.value)}</div>
          </div>
        )}
      </div>
    </section>
  );
}
