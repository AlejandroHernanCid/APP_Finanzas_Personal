import React from 'react';
import ExpensesDonutChart from './ExpensesDonutChart';
import KpiPanels from './KpiPanels';
import IncomeSourcesSummary from './IncomeSourcesSummary';

export default function ReportsView({
  incomeSources,
  categories = [],
  savingsRate,
  savingsRateChange
}) {
  return (
    <div className="w-full max-w-5xl mx-auto px-container-padding-mobile md:px-container-padding-desktop pb-24">
      {/* Cabecera de Informes */}
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface pt-8 pb-4 mb-4 uppercase tracking-tight font-black">
        INFORMES GENERALES
      </h1>

      {/* Main content grid */}
      <main className="flex flex-col gap-gutter mt-4">
        {/* Gráfico Donut de Desglose de Gastos */}
        <ExpensesDonutChart categories={categories} />


        {/* Paneles de KPIs (Tasa de ahorro) */}
        <KpiPanels
          savingsRate={savingsRate}
          savingsRateChange={savingsRateChange}
        />

        {/* Tabla de Principales Fuentes de Ingreso */}
        <IncomeSourcesSummary sources={incomeSources} />
      </main>
    </div>
  );
}
