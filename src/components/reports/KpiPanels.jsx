import React from 'react';

export default function KpiPanels({ savingsRate = 40 }) {
  // 40% of circumference 251.2 is 100.48. We will calculate the stroke-dasharray based on the savingsRate prop!
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharrayVal = (savingsRate / 100) * circumference;

  return (
    <section className="bg-surface ambient-shadow rounded-xl p-5 border border-surface-container-high hover:shadow-md transition-shadow w-full">
      <h2 className="font-headline-sm text-headline-sm text-on-surface mb-4 uppercase tracking-wider">
        TASA DE AHORRO MEDIA
      </h2>
      <div className="flex items-center gap-6">
        <div className="relative w-28 h-28 shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" fill="none" r={radius} stroke="var(--app-surface-container-low)" strokeWidth="10"></circle>
            <circle
              cx="50"
              cy="50"
              fill="none"
              r={radius}
              stroke="var(--app-primary)"
              strokeDasharray={`${strokeDasharrayVal} ${circumference}`}
              strokeLinecap="round"
              strokeWidth="10"
              style={{ transition: 'stroke-dasharray 0.5s ease-in-out' }}
            ></circle>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold text-[24px]">
              {savingsRate}%
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-label-md font-label-md text-on-surface-variant">
            {savingsRate >= 50 ? 'Excelente tasa de ahorro' : savingsRate >= 20 ? 'Buena tasa de ahorro' : 'Tasa de ahorro baja'}
          </span>
          <span className="text-body-md text-outline">
            Estás ahorrando el {savingsRate}% de tus ingresos este mes.
          </span>
        </div>
      </div>
    </section>
  );
}
