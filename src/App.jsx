import React, { useState, useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import DashboardView from './components/dashboard/DashboardView';
import ReportsView from './components/reports/ReportsView';
import SettingsView from './components/settings/SettingsView';
import { supabase } from './lib/supabaseClient';

const INITIAL_BALANCE = 580487.00;
const INITIAL_INCOME = 8450.00;
const INITIAL_EXPENSES = 2134.50;

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Vacas Navidad', amount: 850.00, percentage: 40, icon: 'flight_takeoff' },
  { id: 2, name: 'Salir / Restaurantes', amount: 320.00, percentage: 15, icon: 'restaurant' },
  { id: 3, name: 'Gasolina', amount: 180.50, percentage: 8, icon: 'local_gas_station' },
  { id: 4, name: 'DAZN', amount: 29.99, percentage: 2, icon: 'live_tv' }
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

  // Load data from Supabase on mount
  useEffect(() => {
    async function loadData() {
      try {
        // 1. Fetch balance from globals table
        const { data: globalData, error: globalErr } = await supabase
          .from('globals')
          .select('balance')
          .eq('id', 1)
          .maybeSingle();

        if (globalErr) throw globalErr;
        if (globalData) {
          setBalance(Number(globalData.balance));
        }

        // 2. Fetch categories
        const { data: catData, error: catErr } = await supabase
          .from('categories')
          .select('*')
          .order('id', { ascending: true });

        if (catErr) throw catErr;
        if (catData && catData.length > 0) {
          const totalExpenses = catData.reduce((sum, c) => sum + Number(c.amount), 0);
          setExpenses(totalExpenses);

          const formattedCats = catData.map(c => ({
            id: c.id,
            name: c.name,
            amount: Number(c.amount),
            icon: c.icon,
            percentage: totalExpenses > 0 ? Math.round((Number(c.amount) / totalExpenses) * 100) : 0
          }));
          setCategories(formattedCats);
        }

        // 3. Fetch incomes
        const { data: incData, error: incErr } = await supabase
          .from('incomes')
          .select('*')
          .order('id', { ascending: true });

        if (incErr) throw incErr;
        if (incData && incData.length > 0) {
          const totalIncomeAmt = incData.reduce((sum, inc) => sum + Number(inc.amount), 0);
          setIncome(totalIncomeAmt);

          const formattedIncs = incData.map(inc => ({
            id: inc.id,
            name: inc.name,
            description: inc.description,
            amount: Number(inc.amount),
            icon: inc.icon
          }));
          setIncomes(formattedIncs);
        }
      } catch (error) {
        console.warn('Could not sync with Supabase tables. Using local simulated data as fallback.', error);
      }
    }
    loadData();
  }, []);

  // Handle transaction insertion
  const handleAddTransaction = async ({ type = 'expense', amount, category }) => {
    if (type === 'expense') {
      let matchedCategoryName = category;
      
      // Fallback/mapping for any legacy option keys
      if (category === 'groceries') {
        matchedCategoryName = 'Alimentación';
      } else if (category === 'utilities') {
        matchedCategoryName = 'Servicios';
      } else if (category === 'entertainment' || category === 'dining') {
        matchedCategoryName = 'Salir / Restaurantes';
      } else if (category === 'transport') {
        matchedCategoryName = 'Gasolina';
      } else if (!category) {
        matchedCategoryName = 'Otros';
      }

      // Update local states
      const newBalance = balance - amount;
      setBalance(newBalance);
      setExpenses(prev => prev + amount);

      setCategories(prevCategories => {
        let categoryExists = prevCategories.some(c => c.name === matchedCategoryName);
        let updated = [];

        if (categoryExists) {
          updated = prevCategories.map(c => {
            if (c.name === matchedCategoryName) {
              return { ...c, amount: c.amount + amount };
            }
            return c;
          });
        } else {
          // Create new category if it doesn't exist
          const defaultIcons = {
            'Alimentación': 'local_mall',
            'Servicios': 'home',
            'Otros': 'payments'
          };
          
          updated = [
            ...prevCategories,
            {
              id: Date.now(),
              name: matchedCategoryName,
              amount: amount,
              percentage: 0,
              icon: defaultIcons[matchedCategoryName] || 'payments'
            }
          ];
        }

        const totalAmt = updated.reduce((sum, c) => sum + c.amount, 0);
        return updated.map(c => ({
          ...c,
          percentage: totalAmt > 0 ? Math.round((c.amount / totalAmt) * 100) : 0
        }));
      });

      // Sync to Supabase
      try {
        await supabase
          .from('globals')
          .update({ balance: newBalance })
          .eq('id', 1);

        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('name', matchedCategoryName)
          .maybeSingle();

        if (catData) {
          await supabase
            .from('categories')
            .update({ amount: Number(catData.amount) + amount })
            .eq('id', catData.id);
        } else {
          const defaultIcons = {
            'Alimentación': 'local_mall',
            'Servicios': 'home',
            'Otros': 'payments'
          };
          await supabase
            .from('categories')
            .insert({
              name: matchedCategoryName,
              amount: amount,
              icon: defaultIcons[matchedCategoryName] || 'payments'
            });
        }
      } catch (err) {
        console.error('Error syncing transaction with Supabase:', err);
      }
    } else {
      // Type is 'income'
      const newBalance = balance + amount;
      setBalance(newBalance);
      setIncome(prev => prev + amount);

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
              return { ...inc, amount: inc.amount + amount };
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

      // Sync to Supabase
      try {
        await supabase
          .from('globals')
          .update({ balance: newBalance })
          .eq('id', 1);

        const { data: incData } = await supabase
          .from('incomes')
          .select('*')
          .eq('name', targetIncomeName)
          .maybeSingle();

        if (incData) {
          await supabase
            .from('incomes')
            .update({ amount: Number(incData.amount) + amount })
            .eq('id', incData.id);
        } else {
          await supabase
            .from('incomes')
            .insert({
              name: targetIncomeName,
              description: targetDescription,
              amount: amount,
              icon: icon
            });
        }
      } catch (err) {
        console.error('Error syncing income with Supabase:', err);
      }
    }
  };

  const handleUpdateBalance = async (newBalance) => {
    setBalance(newBalance);
    try {
      await supabase
        .from('globals')
        .update({ balance: newBalance })
        .eq('id', 1);
    } catch (err) {
      console.error('Error updating balance in Supabase:', err);
    }
  };

  const handleUpdateIncome = async (updatedIncome) => {
    setIncomes(prev => {
      const updated = prev.map(inc => inc.id === updatedIncome.id ? updatedIncome : inc);
      const totalIncome = updated.reduce((sum, inc) => sum + inc.amount, 0);
      setIncome(totalIncome);
      return updated;
    });

    try {
      await supabase
        .from('incomes')
        .update({
          name: updatedIncome.name,
          description: updatedIncome.description,
          amount: updatedIncome.amount,
          icon: updatedIncome.icon
        })
        .eq('id', updatedIncome.id);
    } catch (err) {
      console.error('Error updating income in Supabase:', err);
    }
  };

  // Handle adding new custom category
  const handleAddCategory = async ({ name, icon }) => {
    setCategories(prev => {
      const updated = [
        ...prev,
        {
          id: Date.now(),
          name,
          amount: 0,
          percentage: 0,
          icon
        }
      ];
      return updated;
    });

    try {
      await supabase
        .from('categories')
        .insert({
          name,
          amount: 0,
          icon
        });
    } catch (err) {
      console.error('Error adding category to Supabase:', err);
    }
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
