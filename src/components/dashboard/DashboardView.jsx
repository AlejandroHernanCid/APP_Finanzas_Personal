import React from 'react';
import BalanceCircle from './BalanceCircle';
import MonthlyTabs from './MonthlyTabs';
import SummaryCards from './SummaryCards';
import QuickAddForm from './QuickAddForm';
import IncomeList from './IncomeList';
import ExpenseCategories from './ExpenseCategories';

export default function DashboardView({
  balance,
  income,
  expenses,
  savings,
  incomes,
  categories,
  activeMonth,
  setActiveMonth,
  onAddTransaction,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
  onUpdateBalance,
  onUpdateIncome,
  onDeleteIncome,
  onAddIncome,
  transactions = [],
  onDeleteTransactionItem
}) {

  return (
    <main className="w-full max-w-5xl mx-auto px-container-padding-mobile md:px-container-padding-desktop pt-6 pb-stack-lg flex flex-col gap-stack-lg animate-fade-in">
      {/* Top dashboard section with responsive grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-stack-lg lg:gap-y-gutter gap-x-gutter items-center">
        {/* Círculo de Saldo Bancario */}
        <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
          <BalanceCircle balance={balance} onUpdateBalance={onUpdateBalance} income={income} expenses={expenses} />
        </div>

        {/* Selector de Meses */}
        <div className="lg:col-span-12 order-2 lg:order-1 flex justify-center w-full">
          <MonthlyTabs activeMonth={activeMonth} setActiveMonth={setActiveMonth} />
        </div>

        {/* Resumen de Cuentas (Tarjetas) */}
        <div className="lg:col-span-7 w-full order-3 lg:order-3">
          <SummaryCards income={income} expenses={expenses} savings={savings} />
        </div>
      </div>

      {/* Sección principal: Formularios y Listas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-stack-lg lg:gap-gutter">
        {/* Columna Izquierda: Añadir Rápido e Ingresos */}
        <div className="lg:col-span-5 flex flex-col gap-stack-lg">
          <QuickAddForm onAddTransaction={onAddTransaction} categories={categories} incomes={incomes} />
          <IncomeList incomes={incomes} onUpdateIncome={onUpdateIncome} onDeleteIncome={onDeleteIncome} onAddIncome={onAddIncome} />
        </div>

        {/* Columna Derecha: Gastos por Categoría */}
        <div className="lg:col-span-7">
          <ExpenseCategories 
            categories={categories} 
            onAddCategory={onAddCategory} 
            onUpdateCategory={onUpdateCategory}
            onDeleteCategory={onDeleteCategory}
            transactions={transactions}
            onDeleteTransactionItem={onDeleteTransactionItem}
          />
        </div>
      </div>
    </main>
  );
}
