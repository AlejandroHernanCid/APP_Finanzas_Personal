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

      {/* Main content grid */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-gutter mt-4 items-start animate-fade-in">
        {/* Gráfico Donut de Desglose de Gastos */}
        <div className="lg:col-span-12">
          <ExpensesDonutChart categories={categories} income={income} />
        </div>

        {/* Paneles de KPIs (Tasa de ahorro) */}
        <div className="lg:col-span-5 w-full flex justify-center lg:justify-stretch">
          <KpiPanels
            savingsRate={savingsRate}
          />
        </div>

        {/* Tabla de Principales Fuentes de Ingreso */}
        <div className="lg:col-span-7 w-full">
          <IncomeSourcesSummary sources={incomeSources} />
        </div>
      </main>
    </div>
  );
}
