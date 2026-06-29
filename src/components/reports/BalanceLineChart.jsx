import React, { useState } from 'react';

export default function BalanceLineChart({ balance = 0, monthlyStats = [] }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR'
    }).format(val);
  };

  // Find max value to scale chart points properly (minimum scale height is 1000)
  const maxVal = Math.max(
    1000,
    ...monthlyStats.map(s => s.income),
    ...monthlyStats.map(s => s.expenses)
  );

  const monthsMap = {
    'JUNIO': { abbrev: 'JUN', cx: 20 },
    'JULIO': { abbrev: 'JUL', cx: 85 },
    'AGOSTO': { abbrev: 'AGO', cx: 150 },
    'SEPTIEMBRE': { abbrev: 'SEP', cx: 215 },
    'OCTUBRE': { abbrev: 'OCT', cx: 280 }
  };

  // Generate chart paths and points
  // SVG viewBox is 300x150. Graph area height is between y=20 and y=120 (height=100)
  const primaryPoints = [];
  const secondaryPoints = [];

  monthlyStats.forEach(stat => {
    const config = monthsMap[stat.month];
    if (!config) return;

    // y position is inverted in SVG: max value is at y=20, min value (0) is at y=120
    const primaryY = 120 - (stat.income / maxVal) * 100;
    const secondaryY = 120 - (stat.expenses / maxVal) * 100;

    primaryPoints.push({
      cx: config.cx,
      cy: Math.round(primaryY),
      label: `Ingresos ${stat.month}`,
      value: stat.income,
      monthAbbrev: config.abbrev
    });

    secondaryPoints.push({
      cx: config.cx,
      cy: Math.round(secondaryY),
      label: `Gastos ${stat.month}`,
      value: stat.expenses,
      monthAbbrev: config.abbrev
    });
  });

  // Sort by cx ascending to draw path correctly
  primaryPoints.sort((a, b) => a.cx - b.cx);
  secondaryPoints.sort((a, b) => a.cx - b.cx);

  // Generate SVG path strings "M cx cy L cx cy ..."
  const primaryPath = primaryPoints.length > 0
    ? primaryPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.cx} ${pt.cy}`).join(' ')
    : '';

  const secondaryPath = secondaryPoints.length > 0
    ? secondaryPoints.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.cx} ${pt.cy}`).join(' ')
    : '';

  // Area under primary line: starts at first point, goes to all points, then drops to bottom line (y=120) and goes back to first point's X
  let primaryAreaPath = '';
  if (primaryPoints.length > 0) {
    const first = primaryPoints[0];
    const last = primaryPoints[primaryPoints.length - 1];
    primaryAreaPath = `${primaryPath} L ${last.cx} 120 L ${first.cx} 120 Z`;
  }

  return (
    <section className="bg-surface ambient-shadow rounded-xl p-5 relative mt-2 border border-surface-container-high">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="font-label-sm text-label-sm text-outline uppercase tracking-wider mb-1">
            BALANCE TOTAL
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

          {/* Área bajo la línea primaria (Ingresos) */}
          {primaryAreaPath && (
            <path className="chart-area-primary" d={primaryAreaPath}></path>
          )}

          {/* Línea Primaria (Ingresos) */}
          {primaryPath && (
            <path className="line-primary" d={primaryPath}></path>
          )}
          {primaryPoints.map((pt, i) => (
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
          {secondaryPath && (
            <path className="line-secondary" d={secondaryPath}></path>
          )}
          {secondaryPoints.map((pt, i) => (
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
          {Object.entries(monthsMap).map(([mName, mConf]) => (
            <text key={mName} className="chart-label" textAnchor="middle" x={mConf.cx} y="145">
              {mConf.abbrev}
            </text>
          ))}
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
