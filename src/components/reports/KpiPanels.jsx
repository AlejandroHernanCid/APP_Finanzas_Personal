import React from 'react';

export default function KpiPanels({ savingsRate = 40, savingsRateChange = 5, goalProgress = 65, goalAmount = 650, goalTarget = 1000 }) {
  // 40% of circumference 251.2 is 100.48. We will calculate the stroke-dasharray based on the savingsRate prop!
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharrayVal = (savingsRate / 100) * circumference;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter">
      {/* Tasa de Ahorro Media */}
      <section className="bg-surface ambient-shadow rounded-xl p-4 flex flex-col items-center text-center border border-surface-container-high hover:shadow-md transition-shadow">
        <h3 className="font-label-sm text-label-sm text-outline mb-4 h-8 flex items-center uppercase tracking-wider">
          TASA DE AHORRO MEDIA
        </h3>
        <div className="relative w-24 h-24 mb-2">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" fill="none" r={radius} stroke="#f2f3ff" strokeWidth="10"></circle>
            <circle
              cx="50"
              cy="50"
              fill="none"
              r={radius}
              stroke="#004ac6"
              strokeDasharray={`${strokeDasharrayVal} ${circumference}`}
              strokeLinecap="round"
              strokeWidth="10"
              style={{ transition: 'stroke-dasharray 0.5s ease-in-out' }}
            ></circle>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
              {savingsRate}%
            </span>
          </div>
        </div>
        <span className="font-label-sm text-label-sm text-primary bg-primary-fixed px-3 py-1 rounded-full font-semibold">
          +{savingsRateChange}% vs mes ant.
        </span>
      </section>

      {/* Objetivo de Ahorro */}
      <section className="bg-surface ambient-shadow rounded-xl p-5 flex flex-col border border-surface-container-high hover:shadow-md transition-shadow">
        <h3 className="font-label-sm text-label-sm text-outline mb-1 uppercase tracking-wider">
          OBJETIVO SEPTIEMBRE
        </h3>
        <p className="font-body-md text-body-md font-bold text-on-surface mb-6">
          Ser Feliz 😊
        </p>
        <div className="mt-auto">
          <div className="flex justify-between items-end mb-2">
            <span className="font-label-sm text-label-sm text-outline">Progreso</span>
            <span className="font-label-md text-label-md font-semibold text-on-surface">
              {goalProgress}%
            </span>
          </div>
          <div className="h-3 w-full bg-surface-container-low rounded-full overflow-hidden border border-surface-container-high/40">
            <div
              className="h-full bg-secondary-container rounded-full transition-all duration-500"
              style={{ width: `${goalProgress}%` }}
            ></div>
          </div>
          <p className="font-label-sm text-label-sm text-outline mt-2 text-right">
            €{goalAmount} / €{goalTarget}
          </p>
        </div>
      </section>
    </div>
  );
}
