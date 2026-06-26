import React, { useState, useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import DashboardView from './components/dashboard/DashboardView';
import ReportsView from './components/reports/ReportsView';
import SettingsView from './components/settings/SettingsView';

const INITIAL_BALANCE = 580487.00;
const INITIAL_INCOME = 8450.00;
const INITIAL_EXPENSES = 2134.50;

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Vacas Navidad', amount: 850.00, percentage: 40, progress: 80, limit: 1062, icon: 'flight_takeoff' },
  { id: 2, name: 'Salir / Restaurantes', amount: 320.00, percentage: 15, progress: 65, limit: 492, icon: 'restaurant' },
  { id: 3, name: 'Gasolina', amount: 180.50, percentage: 8, progress: 45, limit: 401, icon: 'local_gas_station' },
  { id: 4, name: 'DAZN', amount: 29.99, percentage: 2, progress: 90, limit: 33, icon: 'live_tv' }
];

const INITIAL_INCOMES = [
  { id: 1, name: 'Sueldo Alex', description: 'Salario Mensual', amount: 4200.00, icon: 'work' },
  { id: 2, name: 'Sueldo Aroa', description: 'Salario Mensual', amount: 4250.00, icon: 'work' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Financial States
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [income, setIncome] = useState(INITIAL_INCOME);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [incomes, setIncomes] = useState(INITIAL_INCOMES);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handle transaction insertion
  const handleAddTransaction = ({ type = 'expense', amount, category }) => {
    if (type === 'expense') {
      let matchedCategoryName = '';
      
      // Map form category option to existing category name
      switch (category) {
        case 'groceries':
          matchedCategoryName = 'Alimentación';
          break;
        case 'utilities':
          matchedCategoryName = 'Servicios';
          break;
        case 'entertainment':
        case 'dining':
          matchedCategoryName = 'Salir / Restaurantes';
          break;
        case 'transport':
          matchedCategoryName = 'Gasolina';
          break;
        default:
          matchedCategoryName = 'Otros';
      }

      // Update balance and expenses
      setBalance(prev => prev - amount);
      setExpenses(prev => prev + amount);

      // Update categories
      setCategories(prevCategories => {
        let categoryExists = prevCategories.some(c => c.name === matchedCategoryName);
        let updated = [];

        if (categoryExists) {
          updated = prevCategories.map(c => {
            if (c.name === matchedCategoryName) {
              const newAmt = c.amount + amount;
              const newProgress = Math.round((newAmt / c.limit) * 100);
              return {
                ...c,
                amount: newAmt,
                progress: newProgress
              };
            }
            return c;
          });
        } else {
          // Create new category if it doesn't exist
          const defaultLimit = 300;
          const defaultIcons = {
            'Alimentación': 'local_mall',
            'Servicios': 'home',
            'Otros': 'payments'
          };
          const newProgress = Math.round((amount / defaultLimit) * 100);
          
          updated = [
            ...prevCategories,
            {
              id: Date.now(),
              name: matchedCategoryName,
              amount: amount,
              limit: defaultLimit,
              progress: newProgress,
              percentage: 0,
              icon: defaultIcons[matchedCategoryName] || 'payments'
            }
          ];
        }

        // Recalculate percentages relative to new expenses total
        const totalAmt = updated.reduce((sum, c) => sum + c.amount, 0);
        return updated.map(c => ({
          ...c,
          percentage: totalAmt > 0 ? Math.round((c.amount / totalAmt) * 100) : 0
        }));
      });
    } else {
      // Type is 'income'
      setBalance(prev => prev + amount);
      setIncome(prev => prev + amount);

      // Map category choice to income list item name
      let targetIncomeName = '';
      let targetDescription = 'Ingresos Extra';
      let icon = 'payments';

      if (category === 'salary_alex') {
        targetIncomeName = 'Sueldo Alex';
        targetDescription = 'Salario Mensual';
        icon = 'work';
      } else if (category === 'salary_aroa') {
        targetIncomeName = 'Sueldo Aroa';
        targetDescription = 'Salario Mensual';
        icon = 'work';
      } else if (category === 'extra') {
        targetIncomeName = 'Ingreso Extra';
        targetDescription = 'Ingresos Adicionales';
        icon = 'payments';
      } else {
        targetIncomeName = 'Otros Ingresos';
        targetDescription = 'Otros Conceptos';
        icon = 'payments';
      }

      setIncomes(prevIncomes => {
        let incomeExists = prevIncomes.some(inc => inc.name === targetIncomeName);
        if (incomeExists) {
          return prevIncomes.map(inc => {
            if (inc.name === targetIncomeName) {
              return {
                ...inc,
                amount: inc.amount + amount
              };
            }
            return inc;
          });
        } else {
          return [
            ...prevIncomes,
            {
              id: Date.now(),
              name: targetIncomeName,
              description: targetDescription,
              amount: amount,
              icon: icon
            }
          ];
        }
      });
    }
  };

  const handleUpdateBalance = (newBalance) => {
    setBalance(newBalance);
  };

  const handleUpdateIncome = (updatedIncome) => {
    setIncomes(prev => {
      const updated = prev.map(inc => inc.id === updatedIncome.id ? updatedIncome : inc);
      const totalIncome = updated.reduce((sum, inc) => sum + inc.amount, 0);
      setIncome(totalIncome);
      return updated;
    });
  };

  // Handle adding new custom category
  const handleAddCategory = ({ name, limit, icon }) => {
    setCategories(prev => {
      const updated = [
        ...prev,
        {
          id: Date.now(),
          name,
          amount: 0,
          limit,
          progress: 0,
          percentage: 0,
          icon
        }
      ];
      return updated;
    });
  };

  // Reset simulated data
  const handleResetData = () => {
    setBalance(INITIAL_BALANCE);
    setIncome(INITIAL_INCOME);
    setExpenses(INITIAL_EXPENSES);
    setCategories(INITIAL_CATEGORIES);
    setIncomes(INITIAL_INCOMES);
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const savings = income - expenses;

  // Calculate stats for Reports page
  // Savings Rate = (Savings / Income) * 100
  const savingsRate = income > 0 ? Math.max(0, Math.round((savings / income) * 100)) : 0;
  
  // Simulated goal values
  const goalTarget = 1000;
  // Let's set goalAmount as 65% of 1000 = €650 by default, or scale it dynamically with savings!
  const goalProgress = Math.min(100, Math.max(0, Math.round((savings / goalTarget) * 100)));
  const goalAmount = Math.max(0, Math.round(savings));

  return (
    <div className="min-h-screen bg-background text-on-background pb-[100px] md:pb-0 font-body-md transition-colors duration-250">
      {/* Barra de Navegación común */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Renderizado Condicional de Vistas */}
      <div className="animate-fade-in">
        {activeTab === 'home' && (
          <DashboardView
            balance={balance}
            income={income}
            expenses={expenses}
            savings={savings}
            incomes={incomes}
            categories={categories}
            onAddTransaction={handleAddTransaction}
            onAddCategory={handleAddCategory}
            onUpdateBalance={handleUpdateBalance}
            onUpdateIncome={handleUpdateIncome}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            balance={balance / 10} // Just standard scaling like the original mockup value: €58,048.70 vs €580,487.00
            incomeSources={incomes}
            savingsRate={savingsRate}
            savingsRateChange={5} // Fixed comparison from mockup
            goalProgress={goalProgress}
            goalAmount={goalAmount}
            goalTarget={goalTarget}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            onResetData={handleResetData}
            isDarkMode={isDarkMode}
            onToggleDarkMode={toggleDarkMode}
          />
        )}
      </div>
    </div>
  );
}
