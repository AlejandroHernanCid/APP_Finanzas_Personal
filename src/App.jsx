import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/layout/Navbar';
import DashboardView from './components/dashboard/DashboardView';
import ReportsView from './components/reports/ReportsView';
import ShoppingView from './components/shopping/ShoppingView';
import SettingsView from './components/settings/SettingsView';
import AuthView from './components/auth/AuthView';
import { supabase } from './lib/supabaseClient';

const INITIAL_BALANCE = 0.00;
const INITIAL_INCOME = 0.00;
const INITIAL_EXPENSES = 0.00;

const getCurrentMonthString = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${yyyy}-${mm}`;
};

const generateUUID = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const saveShoppingListsLocal = (ownerId, lists) => {
  if (!ownerId) return;
  try {
    localStorage.setItem(`truebalance-shopping-${ownerId}`, JSON.stringify(lists));
  } catch (err) {
    console.warn('Could not save shopping lists to localStorage:', err);
  }
};

const readShoppingListsLocal = (ownerId) => {
  if (!ownerId) return null;
  try {
    const raw = localStorage.getItem(`truebalance-shopping-${ownerId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('truebalance-dark-mode');
    return saved === 'true';
  });
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState({ show: false, type: null, item: null });
  const [initialBalancePrompt, setInitialBalancePrompt] = useState(false);
  const [initialBalanceInput, setInitialBalanceInput] = useState('');

  // Month management state
  const [activeMonth, setActiveMonth] = useState(getCurrentMonthString());
  const [monthlyStats, setMonthlyStats] = useState([]);

  // Financial States
  const [balance, setBalance] = useState(0.00);
  const [income, setIncome] = useState(0.00);
  const [expenses, setExpenses] = useState(0.00);
  const [categories, setCategories] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [shoppingLists, setShoppingLists] = useState([]);

  // Shared accounts state
  const [effectiveUserId, setEffectiveUserId] = useState(null);
  const [shares, setShares] = useState({ sent: [], received: [] });

  // Pull-to-refresh state
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const touchStartY = useRef(0);
  const isPulling = useRef(false);
  const PULL_THRESHOLD = 80;

  // Refs for tracking values inside stable event listeners
  const pullDistanceRef = useRef(0);
  const isRefreshingRef = useRef(false);
  const handleRefreshRef = useRef(null);

  const handleRefresh = useCallback(async () => {
    if (!session?.user?.id) return;
    setIsRefreshing(true);
    await loadUserData(session.user.id, activeMonth, { seed: false });
    await fetchShares();
    setIsRefreshing(false);
  }, [session, activeMonth]);

  // Sync refs with state/props
  pullDistanceRef.current = pullDistance;
  isRefreshingRef.current = isRefreshing;
  handleRefreshRef.current = handleRefresh;

  useEffect(() => {
    const onTouchStart = (e) => {
      if (window.scrollY === 0) {
        touchStartY.current = e.touches[0].clientY;
        isPulling.current = true;
      }
    };

    const onTouchMove = (e) => {
      if (!isPulling.current) return;
      const diff = e.touches[0].clientY - touchStartY.current;
      if (diff > 0 && window.scrollY === 0) {
        const dist = Math.min(diff * 0.5, 120);
        pullDistanceRef.current = dist;
        setPullDistance(dist);
      } else {
        isPulling.current = false;
        pullDistanceRef.current = 0;
        setPullDistance(0);
      }
    };

    const onTouchEnd = () => {
      if (isPulling.current) {
        if (pullDistanceRef.current >= PULL_THRESHOLD && !isRefreshingRef.current) {
          if (handleRefreshRef.current) {
            handleRefreshRef.current();
          }
        }
      }
      isPulling.current = false;
      pullDistanceRef.current = 0;
      setPullDistance(0);
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: true });
    document.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('touchend', onTouchEnd);
    };
  }, []);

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

  // Load data from Supabase when session or activeMonth changes
  useEffect(() => {
    if (!session?.user?.id) return;
    loadUserData(session.user.id, activeMonth, { seed: true });
    fetchShares();
  }, [session, activeMonth]);

  // Real-time sync for shopping lists and items across shared accounts / devices
  useEffect(() => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;

    let refreshTimer = null;
    const scheduleRefresh = () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        loadShoppingLists(ownerId);
      }, 150);
    };

    const channel = supabase
      .channel(`shopping-realtime-${ownerId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shopping_lists' },
        scheduleRefresh
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'shopping_items' },
        scheduleRefresh
      )
      .subscribe();

    return () => {
      if (refreshTimer) clearTimeout(refreshTimer);
      supabase.removeChannel(channel);
    };
  }, [effectiveUserId, session?.user?.id]);

  const fetchShares = async () => {
    if (!session?.user?.id) return;
    try {
      const { data, error } = await supabase
        .from('household_shares')
        .select('*');
      if (error) throw error;

      const sent = data.filter(s => s.owner_id === session.user.id);
      const received = data.filter(s =>
        s.partner_id === session.user.id ||
        s.partner_email.toLowerCase() === session.user.email.toLowerCase()
      );

      setShares({ sent, received });
    } catch (err) {
      console.error('Error fetching shares:', err);
    }
  };

  const loadUserData = async (userId, month, options = { seed: true }) => {
    try {
      // 1. Fetch balance from globals table (RLS allows only the row of the effective owner)
      const { data: globalData, error: globalErr } = await supabase
        .from('globals')
        .select('balance, user_id')
        .maybeSingle();

      if (globalErr) throw globalErr;

      let effectiveId = userId;
      if (globalData) {
        setBalance(Number(globalData.balance));
        effectiveId = globalData.user_id;
        setInitialBalancePrompt(false);
      } else {
        // En lugar de inicializar a 0 directamente, mostramos el prompt
        setInitialBalancePrompt(true);
      }
      setEffectiveUserId(effectiveId);

      // Get/initialize seeded months list from localStorage
      const seededKey = `truebalance-seeded-${effectiveId}`;
      let seededMonths = [];
      try {
        seededMonths = JSON.parse(localStorage.getItem(seededKey) || '[]');
      } catch (e) {
        seededMonths = [];
      }
      const isAlreadySeeded = seededMonths.includes(month);

      // 2. Fetch incomes for this specific month
      let { data: incData, error: incErr } = await supabase
        .from('incomes')
        .select('*')
        .eq('user_id', effectiveId)
        .eq('month', month)
        .order('id', { ascending: true });

      if (incErr) throw incErr;

      // If no incomes for this month, seed from the most recent month that has data
      // Only seed on initial month navigation, not after mutations (to allow deleting all items)
      // And only if the month has not been seeded/initialized before
      if (options.seed && !isAlreadySeeded && (!incData || incData.length === 0)) {
        const { data: prevIncs } = await supabase
          .from('incomes')
          .select('name, description, icon, month')
          .eq('user_id', effectiveId)
          .neq('month', month)
          .order('id', { ascending: false });

        if (prevIncs && prevIncs.length > 0) {
          // Get the most recent month from the results
          const latestMonth = prevIncs[0].month;
          const templateIncs = prevIncs.filter(i => i.month === latestMonth);
          // Deduplicate by name
          const seenNames = new Set();
          const uniqueTemplates = templateIncs.filter(i => {
            if (seenNames.has(i.name)) return false;
            seenNames.add(i.name);
            return true;
          });

          if (uniqueTemplates.length > 0) {
            const toInsert = uniqueTemplates.map(t => ({
              user_id: effectiveId,
              name: t.name,
              description: t.description || '',
              amount: 0,
              icon: t.icon || 'payments',
              month: month
            }));
            await supabase.from('incomes').insert(toInsert);

            // Re-fetch after seeding
            const { data: refreshedIncs } = await supabase
              .from('incomes')
              .select('*')
              .eq('user_id', effectiveId)
              .eq('month', month)
              .order('id', { ascending: true });
            incData = refreshedIncs || [];
          }
        }
      }

      const totalIncomeAmt = (incData || []).reduce((sum, inc) => sum + Number(inc.amount), 0);
      setIncome(totalIncomeAmt);

      const formattedIncs = (incData || []).map(inc => ({
        id: inc.id,
        name: inc.name,
        description: inc.description,
        amount: Number(inc.amount),
        icon: inc.icon
      }));
      setIncomes(formattedIncs);

      // 3. Fetch categories for this specific month
      let { data: catData, error: catErr } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', effectiveId)
        .eq('month', month)
        .order('id', { ascending: true });

      if (catErr) throw catErr;

      // If no categories for this month, seed from the most recent month that has data
      // Only seed on initial month navigation, not after mutations (to allow deleting all items)
      // And only if the month has not been seeded/initialized before
      if (options.seed && !isAlreadySeeded && (!catData || catData.length === 0)) {
        const { data: prevCats } = await supabase
          .from('categories')
          .select('name, icon, month')
          .eq('user_id', effectiveId)
          .neq('month', month)
          .order('id', { ascending: false });

        if (prevCats && prevCats.length > 0) {
          const latestMonth = prevCats[0].month;
          const templateCats = prevCats.filter(c => c.month === latestMonth);
          const seenNames = new Set();
          const uniqueTemplates = templateCats.filter(c => {
            if (seenNames.has(c.name)) return false;
            seenNames.add(c.name);
            return true;
          });

          if (uniqueTemplates.length > 0) {
            const toInsert = uniqueTemplates.map(t => ({
              user_id: effectiveId,
              name: t.name,
              amount: 0,
              icon: t.icon || 'payments',
              month: month
            }));
            await supabase.from('categories').insert(toInsert);

            // Re-fetch after seeding
            const { data: refreshedCats } = await supabase
              .from('categories')
              .select('*')
              .eq('user_id', effectiveId)
              .eq('month', month)
              .order('id', { ascending: true });
            catData = refreshedCats || [];
          }
        }
      }

      // Mark the month as seeded/visited in localStorage if it has data
      if ((catData && catData.length > 0) || (incData && incData.length > 0)) {
        if (!seededMonths.includes(month)) {
          seededMonths.push(month);
          localStorage.setItem(seededKey, JSON.stringify(seededMonths));
        }
      }

      const totalExpenses = (catData || []).reduce((sum, c) => sum + Number(c.amount), 0);
      setExpenses(totalExpenses);

      const formattedCats = (catData || []).map(c => ({
        id: c.id,
        name: c.name,
        amount: Number(c.amount),
        icon: c.icon,
        percentage: totalIncomeAmt > 0 ? Math.round((Number(c.amount) / totalIncomeAmt) * 100) : 0
      }));
      setCategories(formattedCats);

      // 4. Fetch all categories and incomes for all months to build monthlyStats dynamically
      const { data: allCats } = await supabase.from('categories').select('month, amount').eq('user_id', effectiveId);
      const { data: allIncs } = await supabase.from('incomes').select('month, amount').eq('user_id', effectiveId);

      const monthsList = ['JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE'];
      const stats = monthsList.map(m => {
        const monthCats = allCats?.filter(c => c.month === m) || [];
        const monthIncs = allIncs?.filter(inc => inc.month === m) || [];
        const exp = monthCats.reduce((sum, c) => sum + Number(c.amount), 0);
        const inc = monthIncs.reduce((sum, inc) => sum + Number(inc.amount), 0);
        return { month: m, income: inc, expenses: exp };
      });
      setMonthlyStats(stats);

      // 5. Fetch transactions for the current month
      const { data: txData, error: txErr } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', effectiveId)
        .eq('month', month)
        .order('created_at', { ascending: false });

      if (!txErr) {
        setTransactions(txData || []);
      }

      // 6. Fetch shopping lists (with automatic localStorage fallback)
      await loadShoppingLists(effectiveId);

    } catch (error) {
      console.warn('Could not sync user data with Supabase tables.', error);
      await loadShoppingLists(userId);
    }
  };

  const loadShoppingLists = async (ownerId) => {
    if (!ownerId) return;
    const localLists = readShoppingListsLocal(ownerId);
    const syncedKey = `truebalance-shopping-synced-${ownerId}`;
    const initKey = `truebalance-shopping-init-${ownerId}`;

    try {
      const { data: dbLists, error: dbErr } = await supabase
        .from('shopping_lists')
        .select('id, title, color, created_at, shopping_items(id, text, completed, quantity, created_at)')
        .eq('user_id', ownerId)
        .order('created_at', { ascending: true });

      if (dbErr) throw dbErr;

      const formatted = (dbLists || []).map((l) => ({
        id: l.id,
        title: l.title,
        color: l.color || 'default',
        items: [...(l.shopping_items || [])]
          .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
          .map((it) => ({
            id: it.id,
            text: it.text,
            completed: Boolean(it.completed),
            quantity: Math.max(1, Number(it.quantity) || 1)
          }))
      }));

      if (formatted.length > 0) {
        localStorage.setItem(syncedKey, 'true');
        localStorage.setItem(initKey, 'true');
        saveShoppingListsLocal(ownerId, formatted);
        setShoppingLists(formatted);
        return;
      }

      // Migrate unsynced local lists to Supabase once tables become available
      if (localLists && localLists.length > 0 && !localStorage.getItem(syncedKey)) {
        for (const list of localLists) {
          await supabase.from('shopping_lists').insert({
            id: list.id,
            user_id: ownerId,
            title: list.title,
            color: list.color || 'default'
          });
          if (list.items && list.items.length > 0) {
            await supabase.from('shopping_items').insert(
              list.items.map((item) => ({
                id: item.id,
                list_id: list.id,
                user_id: ownerId,
                text: item.text,
                completed: Boolean(item.completed),
                quantity: Math.max(1, Number(item.quantity) || 1)
              }))
            );
          }
        }
        localStorage.setItem(syncedKey, 'true');
        localStorage.setItem(initKey, 'true');
        setShoppingLists(localLists);
        return;
      }

      // Initialize default shopping list on first visit
      if (localLists === null && !localStorage.getItem(initKey)) {
        const defaultList = {
          id: generateUUID(),
          title: 'Lista de la Compra',
          color: 'default',
          items: []
        };
        await supabase.from('shopping_lists').insert({
          id: defaultList.id,
          user_id: ownerId,
          title: defaultList.title,
          color: defaultList.color
        });
        localStorage.setItem(syncedKey, 'true');
        localStorage.setItem(initKey, 'true');
        saveShoppingListsLocal(ownerId, [defaultList]);
        setShoppingLists([defaultList]);
        return;
      }

      saveShoppingListsLocal(ownerId, []);
      setShoppingLists([]);
    } catch {
      // Automatic fallback to localStorage if Supabase tables are not created yet or offline
      if (localLists !== null) {
        setShoppingLists(localLists);
      } else {
        const defaultList = {
          id: generateUUID(),
          title: 'Lista de la Compra',
          color: 'default',
          items: []
        };
        localStorage.setItem(initKey, 'true');
        saveShoppingListsLocal(ownerId, [defaultList]);
        setShoppingLists([defaultList]);
      }
    }
  };

  const handleAddShoppingList = async (title = 'Nueva lista') => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return null;

    const newList = {
      id: generateUUID(),
      title: title.trim() || 'Nueva lista',
      color: 'default',
      items: []
    };

    setShoppingLists((prev) => {
      const updated = [...prev, newList];
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      const { error } = await supabase.from('shopping_lists').insert({
        id: newList.id,
        user_id: ownerId,
        title: newList.title,
        color: newList.color
      });
      if (!error) {
        localStorage.setItem(`truebalance-shopping-synced-${ownerId}`, 'true');
      }
    } catch (err) {
      console.warn('Shopping list saved locally (Supabase sync skipped):', err);
    }

    return newList.id;
  };

  const handleUpdateShoppingListTitle = async (listId, newTitle) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    setShoppingLists((prev) => {
      const updated = prev.map((l) => (l.id === listId ? { ...l, title: trimmed } : l));
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_lists')
        .update({ title: trimmed })
        .eq('id', listId);
    } catch (err) {
      console.warn('Shopping list title updated locally:', err);
    }
  };

  const handleUpdateShoppingListColor = async (listId, color) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId || !color) return;

    setShoppingLists((prev) => {
      const updated = prev.map((l) => (l.id === listId ? { ...l, color } : l));
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_lists')
        .update({ color })
        .eq('id', listId);
    } catch (err) {
      console.warn('Shopping list color updated locally:', err);
    }
  };

  const handleDeleteShoppingList = async (listId) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;

    setShoppingLists((prev) => {
      const updated = prev.filter((l) => l.id !== listId);
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_lists')
        .delete()
        .eq('id', listId);
    } catch (err) {
      console.warn('Shopping list deleted locally:', err);
    }
  };

  const handleAddShoppingItem = async (listId, text, quantity = 1) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;
    const trimmed = text.trim();
    if (!trimmed) return;
    const safeQuantity = Math.max(1, Number(quantity) || 1);

    const newItem = {
      id: generateUUID(),
      text: trimmed,
      completed: false,
      quantity: safeQuantity
    };

    setShoppingLists((prev) => {
      const updated = prev.map((l) =>
        l.id === listId ? { ...l, items: [...(l.items || []), newItem] } : l
      );
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase.from('shopping_items').insert({
        id: newItem.id,
        list_id: listId,
        user_id: ownerId,
        text: newItem.text,
        completed: false,
        quantity: safeQuantity
      });
    } catch (err) {
      console.warn('Shopping item added locally:', err);
    }
  };

  const handleToggleShoppingItem = async (listId, itemId, completed) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;

    setShoppingLists((prev) => {
      const updated = prev.map((l) =>
        l.id === listId
          ? {
            ...l,
            items: (l.items || []).map((it) =>
              it.id === itemId ? { ...it, completed } : it
            )
          }
          : l
      );
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_items')
        .update({ completed })
        .eq('id', itemId);
    } catch (err) {
      console.warn('Shopping item toggled locally:', err);
    }
  };

  const handleUpdateShoppingItemText = async (listId, itemId, newText) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;
    const trimmed = newText.trim();
    if (!trimmed) return;

    setShoppingLists((prev) => {
      const updated = prev.map((l) =>
        l.id === listId
          ? {
            ...l,
            items: (l.items || []).map((it) =>
              it.id === itemId ? { ...it, text: trimmed } : it
            )
          }
          : l
      );
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_items')
        .update({ text: trimmed })
        .eq('id', itemId);
    } catch (err) {
      console.warn('Shopping item text updated locally:', err);
    }
  };

  const handleUpdateShoppingItemQuantity = async (listId, itemId, quantity) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;
    const safeQuantity = Math.max(1, Number(quantity) || 1);

    setShoppingLists((prev) => {
      const updated = prev.map((l) =>
        l.id === listId
          ? {
            ...l,
            items: (l.items || []).map((it) =>
              it.id === itemId ? { ...it, quantity: safeQuantity } : it
            )
          }
          : l
      );
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_items')
        .update({ quantity: safeQuantity })
        .eq('id', itemId);
    } catch (err) {
      console.warn('Shopping item quantity updated locally:', err);
    }
  };

  const handleDeleteShoppingItem = async (listId, itemId) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;

    setShoppingLists((prev) => {
      const updated = prev.map((l) =>
        l.id === listId
          ? { ...l, items: (l.items || []).filter((it) => it.id !== itemId) }
          : l
      );
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_items')
        .delete()
        .eq('id', itemId);
    } catch (err) {
      console.warn('Shopping item deleted locally:', err);
    }
  };

  const handleClearCompletedShoppingItems = async (listId) => {
    const ownerId = effectiveUserId || session?.user?.id;
    if (!ownerId) return;

    setShoppingLists((prev) => {
      const updated = prev.map((l) =>
        l.id === listId
          ? { ...l, items: (l.items || []).filter((it) => !it.completed) }
          : l
      );
      saveShoppingListsLocal(ownerId, updated);
      return updated;
    });

    try {
      await supabase
        .from('shopping_items')
        .delete()
        .eq('list_id', listId)
        .eq('completed', true);
    } catch (err) {
      console.warn('Completed shopping items cleared locally:', err);
    }
  };

  const handleInitialBalanceSubmit = async (e) => {
    e.preventDefault();
    if (!session?.user?.id) return;
    const parsed = parseFloat(initialBalanceInput) || 0;

    try {
      await supabase.from('globals').insert({ user_id: session.user.id, balance: parsed });
      setBalance(parsed);
      setInitialBalancePrompt(false);
      await loadUserData(session.user.id, activeMonth);
    } catch (err) {
      console.error('Error saving initial balance:', err);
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

        return updated.map(c => ({
          ...c,
          percentage: income > 0 ? Math.round((c.amount / income) * 100) : 0
        }));
      });

      // Sync to Supabase
      try {
        await supabase
          .from('globals')
          .update({ balance: newBalance })
          .eq('user_id', effectiveUserId);

        const { data: catData } = await supabase
          .from('categories')
          .select('*')
          .eq('user_id', effectiveUserId)
          .eq('name', matchedCategoryName)
          .eq('month', activeMonth)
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
              user_id: effectiveUserId,
              name: matchedCategoryName,
              amount: amount,
              icon: defaultIcons[matchedCategoryName] || 'payments',
              month: activeMonth
            });
        }

        // Log the transaction
        await supabase
          .from('transactions')
          .insert({
            user_id: effectiveUserId,
            category_name: matchedCategoryName,
            amount: amount,
            description: 'Gasto registrado',
            month: activeMonth,
            type: 'expense'
          });

        await loadUserData(session.user.id, activeMonth, { seed: false });
      } catch (err) {
        console.error('Error syncing transaction with Supabase:', err);
      }
    } else {
      // Type is 'income'
      const newBalance = balance + amount;
      setBalance(newBalance);
      setIncome(prev => prev + amount);

      const targetIncomeName = category;
      let targetDescription = 'Ingresos';
      let icon = 'payments';

      const existingIncome = incomes.find(inc => inc.name === targetIncomeName);
      if (existingIncome) {
        targetDescription = existingIncome.description || 'Ingresos';
        icon = existingIncome.icon || 'payments';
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
          .eq('user_id', effectiveUserId);

        const { data: incData } = await supabase
          .from('incomes')
          .select('*')
          .eq('user_id', effectiveUserId)
          .eq('name', targetIncomeName)
          .eq('month', activeMonth)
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
              user_id: effectiveUserId,
              name: targetIncomeName,
              description: targetDescription,
              amount: amount,
              icon: icon,
              month: activeMonth
            });
        }

        // Log the transaction
        await supabase
          .from('transactions')
          .insert({
            user_id: effectiveUserId,
            category_name: targetIncomeName,
            amount: amount,
            description: targetDescription || 'Ingreso registrado',
            month: activeMonth,
            type: 'income'
          });

        await loadUserData(session.user.id, activeMonth, { seed: false });
      } catch (err) {
        console.error('Error syncing income with Supabase:', err);
      }
    }
  };

  const handleDeleteTransactionItem = async (txId, categoryName = null, amount = null) => {
    if (!session?.user?.id) return;
    try {
      if (txId === 'historical' && categoryName && amount) {
        // Refund the balance: balance + amount
        const newBalance = balance + Number(amount);
        await supabase
          .from('globals')
          .update({ balance: newBalance })
          .eq('user_id', effectiveUserId);

        // Fetch category
        const { data: cat } = await supabase
          .from('categories')
          .select('*')
          .eq('user_id', effectiveUserId)
          .eq('name', categoryName)
          .eq('month', activeMonth)
          .maybeSingle();

        if (cat) {
          const newAmount = Math.max(0, Number(cat.amount) - Number(amount));
          await supabase
            .from('categories')
            .update({ amount: newAmount })
            .eq('id', cat.id);
        }
      } else {
        const { data: tx, error: fetchErr } = await supabase
          .from('transactions')
          .select('*')
          .eq('id', txId)
          .single();
        if (fetchErr || !tx) return;

        const { error: delErr } = await supabase
          .from('transactions')
          .delete()
          .eq('id', txId);
        if (delErr) throw delErr;

        if (tx.type === 'expense') {
          const newBalance = balance + Number(tx.amount);
          await supabase
            .from('globals')
            .update({ balance: newBalance })
            .eq('user_id', effectiveUserId);

          const { data: cat } = await supabase
            .from('categories')
            .select('*')
            .eq('user_id', effectiveUserId)
            .eq('name', tx.category_name)
            .eq('month', activeMonth)
            .maybeSingle();

          if (cat) {
            const newAmount = Math.max(0, Number(cat.amount) - Number(tx.amount));
            await supabase
              .from('categories')
              .update({ amount: newAmount })
              .eq('id', cat.id);
          }
        } else {
          const newBalance = Math.max(0, balance - Number(tx.amount));
          await supabase
            .from('globals')
            .update({ balance: newBalance })
            .eq('user_id', effectiveUserId);

          const { data: inc } = await supabase
            .from('incomes')
            .select('*')
            .eq('user_id', effectiveUserId)
            .eq('name', tx.category_name)
            .eq('month', activeMonth)
            .maybeSingle();

          if (inc) {
            const newAmount = Math.max(0, Number(inc.amount) - Number(tx.amount));
            await supabase
              .from('incomes')
              .update({ amount: newAmount })
              .eq('id', inc.id);
          }
        }
      }

      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error deleting transaction item:', err);
    }
  };

  const handleUpdateBalance = async (newBalance) => {
    if (!session?.user?.id) return;
    setBalance(newBalance);
    try {
      await supabase
        .from('globals')
        .update({ balance: newBalance })
        .eq('user_id', effectiveUserId);
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error updating balance in Supabase:', err);
    }
  };

  const handleUpdateIncome = async (updatedIncome) => {
    if (!session?.user?.id) return;
    const oldIncome = incomes.find(inc => inc.id === updatedIncome.id);
    const diff = updatedIncome.amount - (oldIncome ? oldIncome.amount : 0);
    const newBalance = balance + diff;

    setBalance(newBalance);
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

      await supabase
        .from('globals')
        .update({ balance: newBalance })
        .eq('user_id', effectiveUserId);

      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error updating income in Supabase:', err);
    }
  };

  const handleDeleteIncomeRequest = (income) => {
    setDeleteConfirm({ show: true, type: 'income', item: income });
  };

  const executeDeleteIncome = async (incomeId) => {
    if (!session?.user?.id) return;
    const target = incomes.find(inc => inc.id === incomeId);
    if (!target) return;

    const newBalance = balance - target.amount;
    setBalance(newBalance);
    setIncomes(prev => {
      const updated = prev.filter(inc => inc.id !== incomeId);
      const totalIncome = updated.reduce((sum, inc) => sum + inc.amount, 0);
      setIncome(totalIncome);
      return updated;
    });

    try {
      await supabase.from('incomes').delete().eq('id', incomeId);
      await supabase
        .from('transactions')
        .delete()
        .eq('user_id', effectiveUserId)
        .eq('category_name', target.name)
        .eq('month', activeMonth);
      await supabase.from('globals').update({ balance: newBalance }).eq('user_id', effectiveUserId);
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error deleting income from Supabase:', err);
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
          user_id: effectiveUserId,
          name,
          amount: 0,
          icon,
          month: activeMonth
        });
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error adding category to Supabase:', err);
    }
  };

  const handleAddIncome = async ({ name, description, amount = 0.00, icon }) => {
    if (!session?.user?.id) return;
    const newBalance = balance + amount;
    setBalance(newBalance);
    setIncome(prev => prev + amount);

    setIncomes(prev => [
      ...prev,
      {
        id: Date.now(),
        name,
        description,
        amount,
        icon
      }
    ]);

    try {
      await supabase
        .from('globals')
        .update({ balance: newBalance })
        .eq('user_id', effectiveUserId);

      await supabase
        .from('incomes')
        .insert({
          user_id: effectiveUserId,
          name,
          description,
          amount,
          icon,
          month: activeMonth
        });
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error adding income to Supabase:', err);
    }
  };

  const handleUpdateCategory = async (updatedCat) => {
    if (!session?.user?.id) return;
    const oldCat = categories.find(c => c.id === updatedCat.id);
    const diff = updatedCat.amount - (oldCat ? oldCat.amount : 0);
    const newBalance = balance - diff; // Increasing expense reduces balance!

    setBalance(newBalance);
    setCategories(prev => {
      const updated = prev.map(c => c.id === updatedCat.id ? {
        ...updatedCat,
        percentage: 0
      } : c);
      const totalExpenses = updated.reduce((sum, c) => sum + c.amount, 0);
      setExpenses(totalExpenses);
      return updated.map(c => ({
        ...c,
        percentage: income > 0 ? Math.round((c.amount / income) * 100) : 0
      }));
    });

    try {
      await supabase
        .from('categories')
        .update({
          name: updatedCat.name,
          icon: updatedCat.icon,
          amount: updatedCat.amount
        })
        .eq('id', updatedCat.id);

      await supabase
        .from('globals')
        .update({ balance: newBalance })
        .eq('user_id', effectiveUserId);

      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error updating category in Supabase:', err);
    }
  };

  const handleDeleteCategoryRequest = (category) => {
    setDeleteConfirm({ show: true, type: 'category', item: category });
  };

  const executeDeleteCategory = async (catId) => {
    if (!session?.user?.id) return;
    const target = categories.find(c => c.id === catId);
    if (!target) return;

    const newBalance = balance + target.amount; // Deleting expense increases balance!
    setBalance(newBalance);

    setCategories(prev => {
      const updated = prev.filter(c => c.id !== catId);
      const totalExpenses = updated.reduce((sum, c) => sum + c.amount, 0);
      setExpenses(totalExpenses);
      return updated.map(c => ({
        ...c,
        percentage: income > 0 ? Math.round((c.amount / income) * 100) : 0
      }));
    });

    try {
      await supabase.from('categories').delete().eq('id', catId);
      await supabase
        .from('transactions')
        .delete()
        .eq('user_id', effectiveUserId)
        .eq('category_name', target.name)
        .eq('month', activeMonth);
      await supabase.from('globals').update({ balance: newBalance }).eq('user_id', effectiveUserId);
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error deleting category from Supabase:', err);
    }
  };

  // Reset data in Supabase for user
  const handleResetData = async () => {
    if (!session?.user?.id) return;

    try {
      // 1. Reset balance
      await supabase.from('globals').update({ balance: 0.00 }).eq('user_id', effectiveUserId);

      // 2. Delete existing categories for active month
      await supabase.from('categories').delete().eq('user_id', effectiveUserId).eq('month', activeMonth);

      // 3. Delete existing incomes for active month
      await supabase.from('incomes').delete().eq('user_id', effectiveUserId).eq('month', activeMonth);

      // Reload local state
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error resetting database data:', err);
    }
  };

  const handleInvitePartner = async (partnerEmail) => {
    if (!session?.user?.id) return;
    try {
      const { data, error } = await supabase
        .from('household_shares')
        .insert({
          owner_id: session.user.id,
          partner_email: partnerEmail.trim().toLowerCase(),
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;
      await fetchShares();
      return { success: true };
    } catch (err) {
      console.error('Error inviting partner:', err);
      return { success: false, error: err.message };
    }
  };

  const handleAcceptShare = async (shareId) => {
    if (!session?.user?.id) return;
    try {
      const { error } = await supabase
        .from('household_shares')
        .update({
          partner_id: session.user.id,
          status: 'accepted'
        })
        .eq('id', shareId);

      if (error) throw error;
      await fetchShares();
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error accepting share:', err);
    }
  };

  const handleDeleteShare = async (shareId) => {
    if (!session?.user?.id) return;
    try {
      const { error } = await supabase
        .from('household_shares')
        .delete()
        .eq('id', shareId);

      if (error) throw error;
      await fetchShares();
      await loadUserData(session.user.id, activeMonth, { seed: false });
    } catch (err) {
      console.error('Error deleting share:', err);
    }
  };

  const handleDeleteAccount = async () => {
    if (!session?.user?.id) return;
    try {
      const { error } = await supabase.rpc('delete_user_account');
      if (error) throw error;
      await supabase.auth.signOut();
      setSession(null);
    } catch (err) {
      console.error('Error deleting account:', err);
    }
  };

  const handleSignOut = () => {
    setShowLogoutConfirm(true);
  };

  // Sync dark mode class on <html> and persist to localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('truebalance-dark-mode', isDarkMode.toString());
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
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



  return (
    <div className="min-h-screen bg-background text-on-background pb-[100px] md:pb-0 font-body-md transition-colors duration-250">
      {/* Pull-to-refresh indicator */}
      {(pullDistance > 0 || isRefreshing) && (
        <div
          className="fixed top-0 left-0 right-0 z-[60] flex justify-center pointer-events-none transition-all duration-150"
          style={{
            transform: isRefreshing
              ? 'translateY(32px)'
              : `translateY(${Math.min(pullDistance * 0.8, 80)}px)`,
            opacity: isRefreshing ? 1 : Math.min(pullDistance / PULL_THRESHOLD, 1)
          }}
        >
          <div className="w-11 h-11 bg-surface dark:bg-surface-container rounded-full shadow-[0_4px_12px_rgba(0,0,0,0.15)] border border-outline-variant/15 flex items-center justify-center text-primary">
            <span
              className={`material-symbols-outlined text-[24px] ${isRefreshing ? 'animate-spin' : ''}`}
              style={{
                transform: isRefreshing ? 'none' : `rotate(${pullDistance * 4}deg)`
              }}
            >
              refresh
            </span>
          </div>
        </div>
      )}

      {/* Barra de Navegación común */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={session.user}
        onSignOut={handleSignOut}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
      />

      {/* Renderizado Condicional de Vistas */}
      <div key={activeTab} className="animate-tab-switch">
        {activeTab === 'home' && (
          <DashboardView
            balance={balance}
            income={income}
            expenses={expenses}
            savings={savings}
            incomes={incomes}
            categories={categories}
            activeMonth={activeMonth}
            setActiveMonth={setActiveMonth}
            onAddTransaction={handleAddTransaction}
            onAddCategory={handleAddCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategoryRequest}
            onUpdateBalance={handleUpdateBalance}
            onUpdateIncome={handleUpdateIncome}
            onDeleteIncome={handleDeleteIncomeRequest}
            onAddIncome={handleAddIncome}
            transactions={transactions}
            onDeleteTransactionItem={handleDeleteTransactionItem}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            income={income}
            incomeSources={incomes}
            categories={categories}
            savingsRate={savingsRate}
          />
        )}

        {activeTab === 'shopping' && (
          <ShoppingView
            lists={shoppingLists}
            onAddList={handleAddShoppingList}
            onUpdateListTitle={handleUpdateShoppingListTitle}
            onUpdateListColor={handleUpdateShoppingListColor}
            onDeleteList={handleDeleteShoppingList}
            onAddItem={handleAddShoppingItem}
            onToggleItem={handleToggleShoppingItem}
            onUpdateItemText={handleUpdateShoppingItemText}
            onUpdateItemQuantity={handleUpdateShoppingItemQuantity}
            onDeleteItem={handleDeleteShoppingItem}
            onClearCompleted={handleClearCompletedShoppingItems}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            onResetData={handleResetData}
            isDarkMode={isDarkMode}
            onToggleDarkMode={toggleDarkMode}
            user={session.user}
            onSignOut={handleSignOut}
            onDeleteAccount={handleDeleteAccount}
            shares={shares}
            onInvitePartner={handleInvitePartner}
            onAcceptShare={handleAcceptShare}
            onDeleteShare={handleDeleteShare}
          />
        )}
      </div>

      {/* Pop up de Confirmación de Cierre de Sesión */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high dark:border-outline-variant/10">
            <div className="flex items-center gap-3 text-error mb-4">
              <span className="material-symbols-outlined text-[32px]">logout</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Cerrar Sesión</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que deseas salir de tu cuenta? Tendrás que iniciar sesión de nuevo para acceder a tus finanzas.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  setShowLogoutConfirm(false);
                  await supabase.auth.signOut();
                }}
                className="px-4 py-2 rounded-lg bg-error hover:bg-error/90 text-white text-label-md font-bold transition-colors cursor-pointer shadow-sm shadow-error/15"
              >
                Sí, salir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop up de Confirmación de Borrado Premium */}
      {deleteConfirm.show && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-surface-container-high dark:border-outline-variant/10">
            <div className="flex items-center gap-3 text-error mb-4">
              <span className="material-symbols-outlined text-[32px]">delete</span>
              <h3 className="font-bold text-headline-sm text-on-surface">Confirmar Borrado</h3>
            </div>
            <p className="text-body-md text-on-surface-variant mb-6">
              ¿Estás seguro de que deseas eliminar {deleteConfirm.type === 'income' ? 'el ingreso' : 'la categoría'} <strong>"{deleteConfirm.item?.name}"</strong>?
              {deleteConfirm.type === 'category' && ' Se eliminará también todo su gasto acumulado.'}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteConfirm({ show: false, type: null, item: null })}
                className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low text-label-md font-bold text-on-surface transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  const { type, item } = deleteConfirm;
                  setDeleteConfirm({ show: false, type: null, item: null });
                  if (type === 'income') {
                    await executeDeleteIncome(item.id);
                  } else {
                    await executeDeleteCategory(item.id);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-error hover:bg-error/90 text-white text-label-md font-bold transition-colors cursor-pointer shadow-sm shadow-error/15"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pop up Inicial para introducir Saldo Bancario */}
      {initialBalancePrompt && (
        <div className="fixed inset-0 bg-inverse-surface/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-surface-container-lowest rounded-2xl max-w-md w-full p-8 shadow-2xl border border-primary/20">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-16 h-16 bg-primary-container text-on-primary-container rounded-full flex items-center justify-center mb-4">
                <span className="material-symbols-outlined text-[32px]">account_balance_wallet</span>
              </div>
              <h2 className="font-bold text-headline-md text-on-surface mb-2">¡Bienvenido a True Balance!</h2>
              <p className="text-body-md text-on-surface-variant">
                Para empezar a gestionar tus finanzas correctamente, por favor introduce tu saldo bancario actual.
              </p>
            </div>

            <form onSubmit={handleInitialBalanceSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-label-sm font-label-sm text-on-surface-variant">Saldo Bancario Actual (€)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  placeholder="Ej: 1500.50"
                  value={initialBalanceInput}
                  onChange={(e) => setInitialBalanceInput(e.target.value)}
                  className="w-full bg-surface border border-outline-variant rounded-lg px-4 py-3 text-headline-sm font-bold text-center text-primary focus:border-primary outline-none transition-colors"
                />
              </div>
              <button
                type="submit"
                className="mt-4 w-full bg-primary text-on-primary py-4 rounded-lg text-label-md font-bold hover:bg-on-primary-fixed-variant transition-colors shadow-sm active:scale-[0.99]"
              >
                Comenzar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
