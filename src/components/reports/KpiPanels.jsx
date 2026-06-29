import React from 'react';

export default function KpiPanels({ savingsRate = 40, savingsRateChange = 5 }) {
  // 40% of circumference 251.2 is 100.48. We will calculate the stroke-dasharray based on the savingsRate prop!
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharrayVal = (savingsRate / 100) * circumference;

  return (
    <div className="flex justify-center w-full">
      {/* Tasa de Ahorro Media */}
      <section className="bg-surface ambient-shadow rounded-xl p-6 flex flex-col items-center text-center border border-surface-container-high hover:shadow-md transition-shadow w-full max-w-sm">
        <h3 className="font-label-sm text-label-sm text-outline mb-4 h-8 flex items-center uppercase tracking-wider">
          TASA DE AHORRO MEDIA
        </h3>
        <div className="relative w-28 h-28 mb-4">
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
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold text-[24px]">
              {savingsRate}%
            </span>
          </div>
        </div>
        <span className="font-label-sm text-label-sm text-primary bg-primary-fixed px-3 py-1.5 rounded-full font-semibold">
          +{savingsRateChange}% vs mes ant.
        </span>
      </section>
    </div>
  );
}
