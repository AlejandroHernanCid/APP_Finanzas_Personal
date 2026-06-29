import React, { useState, useEffect } from 'react';
import Navbar from './components/layout/Navbar';
import DashboardView from './components/dashboard/DashboardView';
import ReportsView from './components/reports/ReportsView';
import SettingsView from './components/settings/SettingsView';
import AuthView from './components/auth/AuthView';
import { supabase } from './lib/supabaseClient';

const INITIAL_BALANCE = 580487.00;
const INITIAL_INCOME = 8450.00;
const INITIAL_EXPENSES = 2134.50;

const INITIAL_CATEGORIES = [
  { name: 'Vacas Navidad', amount: 850.00, icon: 'flight_takeoff' },
  { name: 'Salir / Restaurantes', amount: 320.00, icon: 'restaurant' },
  { name: 'Gasolina', amount: 180.50, icon: 'local_gas_station' },
  { name: 'DAZN', amount: 29.99, icon: 'live_tv' }
];

const INITIAL_INCOMES = [
  { name: 'Sueldo Alex', description: 'Salario Mensual', amount: 4200.00, icon: 'work' },
  { name: 'Sueldo Aroa', description: 'Salario Mensual', amount: 4250.00, icon: 'work' }
];

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Financial States
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [income, setIncome] = useState(INITIAL_INCOME);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [categories, setCategories] = useState([]);
  const [incomes, setIncomes] = useState([]);

  // Subscribe to Auth Session changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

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

  // Load data from Supabase when session changes
  useEffect(() => {
    if (!session?.user?.id) return;
    loadUserData(session.user.id);
  }, [session]);

  const loadUserData = async (userId) => {
    try {
      // 1. Fetch balance from globals table
      const { data: globalData, error: globalErr } = await supabase
        .from('globals')
        .select('balance')
        .eq('user_id', userId)
        .maybeSingle();

      if (globalErr) throw globalErr;
      if (globalData) {
        setBalance(Number(globalData.balance));
      } else {
        // Fallback if trigger was slow
        await supabase.from('globals').insert({ user_id: userId, balance: INITIAL_BALANCE });
        setBalance(INITIAL_BALANCE);
      }

      // 2. Fetch categories
      const { data: catData, error: catErr } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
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
      } else {
        setCategories([]);
        setExpenses(0);
      }

      // 3. Fetch incomes
      const { data: incData, error: incErr } = await supabase
        .from('incomes')
        .select('*')
        .eq('user_id', userId)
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
      } else {
        setIncomes([]);
        setIncome(0);
      }
    } catch (error) {
      console.warn('Could not sync user data with Supabase tables.', error);
    }
  };

  // Handle transaction insertion
  const handleAddTransaction = async ({ type = 'expense', amount, category }) => {
    if (!session?.user?.id) return;
    const userId = session.user.id;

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
          .eq('user_id', userId);

        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('user_id', userId)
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
              user_id: userId,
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
          .eq('user_id', userId);

        const { data: incData } = await supabase
          .from('incomes')
          .select('*')
          .eq('user_id', userId)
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
              user_id: userId,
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
    if (!session?.user?.id) return;
    setBalance(newBalance);
    try {
      await supabase
        .from('globals')
        .update({ balance: newBalance })
        .eq('user_id', session.user.id);
    } catch (err) {
      console.error('Error updating balance in Supabase:', err);
    }
  };

  const handleUpdateIncome = async (updatedIncome) => {
    if (!session?.user?.id) return;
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
    if (!session?.user?.id) return;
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
          user_id: session.user.id,
          name,
          amount: 0,
          icon
        });
    } catch (err) {
      console.error('Error adding category to Supabase:', err);
    }
  };

  // Reset simulated data in Supabase for user
  const handleResetData = async () => {
    if (!session?.user?.id) return;
    const userId = session.user.id;

    try {
      // 1. Reset balance
      await supabase.from('globals').update({ balance: INITIAL_BALANCE }).eq('user_id', userId);
      
      // 2. Delete existing categories and insert initial ones
      await supabase.from('categories').delete().eq('user_id', userId);
      await supabase.from('categories').insert(
        INITIAL_CATEGORIES.map(c => ({
          user_id: userId,
          name: c.name,
          amount: c.amount,
          icon: c.icon
        }))
      );

      // 3. Delete existing incomes and insert initial ones
      await supabase.from('incomes').delete().eq('user_id', userId);
      await supabase.from('incomes').insert(
        INITIAL_INCOMES.map(inc => ({
          user_id: userId,
          name: inc.name,
          description: inc.description,
          amount: inc.amount,
          icon: inc.icon
        }))
      );

      // Reload local state
      await loadUserData(userId);
    } catch (err) {
      console.error('Error resetting database data:', err);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!session) {
    return <AuthView />;
  }

  const savings = income - expenses;

  // Calculate stats for Reports page
  // Savings Rate = (Savings / Income) * 100
  const savingsRate = income > 0 ? Math.max(0, Math.round((savings / income) * 100)) : 0;
  
  // Simulated goal values
  const goalTarget = 1000;
  const goalProgress = Math.min(100, Math.max(0, Math.round((savings / goalTarget) * 100)));
  const goalAmount = Math.max(0, Math.round(savings));

  return (
    <div className="min-h-screen bg-background text-on-background pb-[100px] md:pb-0 font-body-md transition-colors duration-250">
      {/* Barra de Navegación común */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} user={session.user} onSignOut={handleSignOut} />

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
            balance={balance}
            incomeSources={incomes}
            categories={categories}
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
            user={session.user}
            onSignOut={handleSignOut}
          />
        )}
      </div>
    </div>
  );
}

