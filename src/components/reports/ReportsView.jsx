import React from 'react';
import ExpensesDonutChart from './ExpensesDonutChart';
import KpiPanels from './KpiPanels';
import IncomeSourcesSummary from './IncomeSourcesSummary';

export default function ReportsView({
  income = 0,
  incomeSources,
  categories = [],
  savingsRate
}) {
  return (
    <div className="w-full max-w-5xl mx-auto px-container-padding-mobile md:px-container-padding-desktop pb-24">
      {/* Cabecera de Informes */}
      <h1 className="font-headline-lg-mobile text-headline-lg-mobile md:text-headline-lg md:font-headline-lg text-on-surface pt-8 pb-4 mb-4 uppercase tracking-tight font-black">
        INFORMES GENERALES
      </h1>

      {/* Main content - all sections full width */}
      <main className="flex flex-col gap-gutter mt-4 animate-fade-in">
        {/* Gráfico Donut de Desglose de Gastos */}
        <ExpensesDonutChart categories={categories} income={income} />

        {/* Paneles de KPIs (Tasa de ahorro) */}
        <KpiPanels savingsRate={savingsRate} />

        {/* Tabla de Principales Fuentes de Ingreso */}
        <IncomeSourcesSummary sources={incomeSources} />
      </main>
    </div>
  );
}
