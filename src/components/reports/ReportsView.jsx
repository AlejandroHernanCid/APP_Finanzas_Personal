import React, { useState } from 'react';
import TimeRangeSelector from './TimeRangeSelector';
import BalanceLineChart from './BalanceLineChart';
import ExpensesDonutChart from './ExpensesDonutChart';
import KpiPanels from './KpiPanels';
import IncomeSourcesSummary from './IncomeSourcesSummary';

export default function ReportsView({
  balance = 0,
  incomeSources,
  categories = [],
  monthlyStats = [],
  // We can pass current statistics metrics to make it even more modular!
  savingsRate,
  savingsRateChange,
  goalProgress,
  goalAmount,
  goalTarget
}) {
  const [activeRange, setActiveRange] = useState('3 MESES');

  return (
    <div className="w-full max-w-5xl mx-auto px-container-padding-mobile md:px-container-padding-desktop pb-24">
      {/* Cabecera de Informes */}
      <header className="pt-stack-md pb-stack-sm sticky top-0 bg-[#F8FAFC]/90 backdrop-blur-md z-40">
        <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface mb-stack-sm uppercase tracking-tight font-black">
          INFORMES GENERALES
        </h1>
        {/* Selector de Rango de Tiempo */}
        <TimeRangeSelector activeRange={activeRange} setActiveRange={setActiveRange} />
      </header>

      {/* Main content grid */}
      <main className="flex flex-col gap-gutter mt-4">
        {/* Gráfico de Balance Lineal */}
        <BalanceLineChart balance={balance} monthlyStats={monthlyStats} />

        {/* Gráfico Donut de Desglose de Gastos */}
        <ExpensesDonutChart categories={categories} />


        {/* Paneles de KPIs (Tasa de ahorro / Objetivo de ahorro) */}
        <KpiPanels
          savingsRate={savingsRate}
          savingsRateChange={savingsRateChange}
          goalProgress={goalProgress}
          goalAmount={goalAmount}
          goalTarget={goalTarget}
        />

        {/* Tabla de Principales Fuentes de Ingreso */}
        <IncomeSourcesSummary sources={incomeSources} />
      </main>
    </div>
  );
}
