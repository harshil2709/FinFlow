// FinFlow Production Build Trigger 2
import { useState, useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster } from '@/components/ui/sonner';
import PageHeader from '@/components/common/PageHeader';
import { useConfirm } from '@/components/common/useConfirm';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { PAGE_META } from '@/components/layout/navigation';
import Dashboard from '@/views/Dashboard';
import Transactions from '@/views/Transactions';
import Budgets from '@/views/Budgets';
import Subscriptions from '@/views/Subscriptions';
import Goals from '@/views/Goals';
import Forecaster from '@/views/Forecaster';
import Profile from '@/views/Profile';
import TransactionDialog from '@/dialogs/TransactionDialog';
import BudgetDialog from '@/dialogs/BudgetDialog';
import SubscriptionDialog from '@/dialogs/SubscriptionDialog';
import { NewGoalDialog, DepositDialog } from '@/dialogs/GoalDialogs';
import AuthDialog from '@/dialogs/AuthDialog';
import EditProfileDialog from '@/dialogs/EditProfileDialog';
import SettingsDialog from '@/dialogs/SettingsDialog';
import AiCoachDialog from '@/dialogs/AiCoachDialog';
import Reminders from '@/components/Reminders';
import { API_BASE, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/lib/constants';
import { formatDate, toISODate } from '@/lib/format';

function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Data State
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Forms
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);

  // Form inputs (Add/Edit)
  const [formTitle, setFormTitle] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formType, setFormType] = useState('expense');
  const [formCategory, setFormCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [formDate, setFormDate] = useState(toISODate());
  const [formDescription, setFormDescription] = useState('');

  // Form inputs (Budget)
  const [budgetCategory, setBudgetCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [budgetLimit, setBudgetLimit] = useState('');

  // Filtering / Searching
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // System DB Status
  const [dbStatus, setDbStatus] = useState({ connected: false, type: 'Checking...' });

  // Subscriptions State
  const [subscriptions, setSubscriptions] = useState([]);
  const [showSubModal, setShowSubModal] = useState(false);
  const [subTitle, setSubTitle] = useState('');
  const [subAmount, setSubAmount] = useState('');
  const [subCycle, setSubCycle] = useState('monthly');
  const [subCategory, setSubCategory] = useState('Entertainment');
  const [subDueDate, setSubDueDate] = useState(toISODate());
  const [editingSub, setEditingSub] = useState(null);

  // Savings Goals State
  const [goals, setGoals] = useState([]);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalDate, setGoalDate] = useState(toISODate());
  const [goalCategory, setGoalCategory] = useState('Savings');
  const [depositAmount, setDepositAmount] = useState('');

  // FinFlow Horizon Forecaster State
  const [forecastMonthlyExtra, setForecastMonthlyExtra] = useState(5000);
  const [forecastReturnRate, setForecastReturnRate] = useState(8);
  const [forecastCutPercent, setForecastCutPercent] = useState(10);

  // AI LLM Integration State
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiParsing, setAiParsing] = useState(false);
  const [showAiChatModal, setShowAiChatModal] = useState(false);
  const [aiChatQuery, setAiChatQuery] = useState('');
  const [aiChatMessages, setAiChatMessages] = useState([
    { sender: 'ai', text: 'Hello! I am your FinFlow AI Financial Coach. Ask me anything about your spending, budget optimizations, or savings strategies!' }
  ]);
  const [aiChatLoading, setAiChatLoading] = useState(false);
  const [isScanningReceipt, setIsScanningReceipt] = useState(false);
  const fileInputRef = useRef(null);

  // Settings State
  const [currencySymbol, setCurrencySymbol] = useState(() => localStorage.getItem('finflow_currency') || '₹');
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [alertBudgetWarnings, setAlertBudgetWarnings] = useState(() => localStorage.getItem('finflow_alert_budget') !== 'false');
  const [alertSubReminders, setAlertSubReminders] = useState(() => localStorage.getItem('finflow_alert_sub') !== 'false');

  const handleSaveSettings = () => {
    localStorage.setItem('finflow_currency', currencySymbol);
    localStorage.setItem('finflow_alert_budget', alertBudgetWarnings);
    localStorage.setItem('finflow_alert_sub', alertSubReminders);
    addToast('Account settings updated!', 'success');
    setShowSettingsModal(false);
  };

  const handleCloseSettings = () => {
    setCurrencySymbol(localStorage.getItem('finflow_currency') || '₹');
    setAlertBudgetWarnings(localStorage.getItem('finflow_alert_budget') !== 'false');
    setAlertSubReminders(localStorage.getItem('finflow_alert_sub') !== 'false');
    setShowSettingsModal(false);
  };

  // Authentication State
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('finflow_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authToken, setAuthToken] = useState(() => localStorage.getItem('finflow_token') || '');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Edit Profile State
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editProfileName, setEditProfileName] = useState('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editProfileName.trim()) {
      addToast('Please enter a valid name', 'error');
      return;
    }
    const updatedUser = currentUser 
      ? { ...currentUser, name: editProfileName.trim() }
      : { id: 'local_user', name: editProfileName.trim(), email: 'user@finflow.app' };
    
    setCurrentUser(updatedUser);
    localStorage.setItem('finflow_user', JSON.stringify(updatedUser));
    addToast('Profile name updated successfully!', 'success');
    setShowEditProfileModal(false);
  };

  // Helper for Auth Headers
  const getAuthHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
  };

  // Trigger toast notification
  const addToast = (message, type = 'success') => {
    (toast[type] || toast)(message);
  };

  const [confirm, confirmDialog] = useConfirm();
  const [loadError, setLoadError] = useState(false);

  // Authentication Handlers
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
      const body = authMode === 'register' 
        ? { name: authName, email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      const data = await res.json();

      if (data.success) {
        setAuthToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem('finflow_token', data.token);
        localStorage.setItem('finflow_user', JSON.stringify(data.user));
        addToast(authMode === 'register' ? 'Account created! Welcome to FinFlow.' : 'Logged in successfully!', 'success');
        setShowAuthModal(false);
        setAuthPassword('');
        setAuthName('');
        setAuthEmail('');
      } else {
        setAuthError(data.error || 'Authentication failed. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setAuthError('Connection error. Please check server connection.');
    } finally {
      setAuthLoading(false);
    }
  };

  const openAuthModal = (mode = 'login') => {
    setAuthMode(mode);
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthError('');
    setShowAuthModal(true);
  };

  const clearSession = () => {
    setAuthToken('');
    setCurrentUser(null);
    localStorage.removeItem('finflow_token');
    localStorage.removeItem('finflow_user');
    setShowProfileMenu(false);
    setTransactions([]);
    setBudgets([]);
    setSubscriptions([]);
    setGoals([]);
  };

  const handleLogout = () => {
    clearSession();
    addToast('Logged out successfully', 'info');
  };

  // Fetch all transactions
  const fetchTransactions = async () => {
    try {
      const res = await fetch(`${API_BASE}/expenses`, { headers: getAuthHeaders() });
      if (res.status === 401) {
        clearSession();
        addToast('Your session has expired. Please sign in again.', 'error');
        openAuthModal('login');
        return;
      }
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setTransactions(data.data);
      } else {
        setTransactions([]);
      }
      setLoadError(false);
    } catch (err) {
      console.error(err);
      setTransactions([]);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Budgets
  const getBudgets = async () => {
    try {
      const res = await fetch(`${API_BASE}/budgets`, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setBudgets(data.data);
      } else {
        setBudgets([]);
      }
    } catch (err) {
      console.error(err);
      setBudgets([]);
    }
  };

  // Fetch subscriptions
  const fetchSubscriptions = async () => {
    try {
      const res = await fetch(`${API_BASE}/subscriptions`, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setSubscriptions(data.data);
      } else {
        setSubscriptions([]);
      }
    } catch (err) {
      console.error(err);
      setSubscriptions([]);
    }
  };

  // Fetch Savings Goals
  const fetchGoals = async () => {
    try {
      const res = await fetch(`${API_BASE}/goals`, { headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setGoals(data.data);
      } else {
        setGoals([]);
      }
    } catch (err) {
      console.error(err);
      setGoals([]);
    }
  };

  // Fetch DB Connection Status
  const fetchDbStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/status`);
      const data = await res.json();
      if (data.success) {
        setDbStatus({ connected: data.dbConnected, type: data.dbType });
      }
    } catch (err) {
      setDbStatus({ connected: false, type: 'Offline Mode' });
    }
  };

  // Submit Goal Handler
  const handleSubmitGoal = async (e) => {
    e.preventDefault();
    if (!goalTitle || !goalTarget || !goalDate) {
      addToast('Please fill in all required goal fields', 'error');
      return;
    }

    const payload = {
      title: goalTitle,
      targetAmount: parseFloat(goalTarget),
      currentAmount: goalCurrent ? parseFloat(goalCurrent) : 0,
      targetDate: goalDate,
      category: goalCategory || 'Savings'
    };

    try {
      const res = await fetch(`${API_BASE}/goals`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Savings goal "${goalTitle}" added!`, 'success');
        setShowGoalModal(false);
        setGoalTitle('');
        setGoalTarget('');
        setGoalCurrent('');
        setGoalCategory('Savings');
        fetchGoals();
      } else {
        addToast(data.message || 'Failed to add goal', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error, try again', 'error');
    }
  };

  // Deposit towards Goal
  const handleDepositGoal = async (e) => {
    e.preventDefault();
    if (!selectedGoal || !depositAmount || parseFloat(depositAmount) <= 0) {
      addToast('Please enter a valid deposit amount', 'error');
      return;
    }

    const currentAmt = Number(selectedGoal?.currentAmount) || 0;
    const newAmount = currentAmt + parseFloat(depositAmount);
    try {
      const res = await fetch(`${API_BASE}/goals/${selectedGoal._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ currentAmount: newAmount })
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Deposited ${currencySymbol}${parseFloat(depositAmount).toLocaleString()} towards ${selectedGoal.title || 'goal'}!`, 'success');
        setShowDepositModal(false);
        setDepositAmount('');
        setSelectedGoal(null);
        fetchGoals();
      } else {
        addToast(data.message || 'Failed to process deposit', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error processing deposit', 'error');
    }
  };

  // Delete Goal
  const handleDeleteGoal = async (id, title) => {
    if (!(await confirm({ title: 'Delete goal?', description: `Are you sure you want to delete goal "${title}"?` }))) return;
    try {
      const res = await fetch(`${API_BASE}/goals/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        addToast(`Goal "${title}" removed`, 'success');
        fetchGoals();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Prompt Parsing Handler
  const handleAiParsePrompt = async (e) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiParsing(true);
    try {
      const res = await fetch(`${API_BASE}/ai/parse-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ prompt: aiPrompt })
      });
      const data = await res.json();
      if (data.success && data.data) {
        const item = data.data;
        const postRes = await fetch(`${API_BASE}/expenses`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(item)
        });
        const postData = await postRes.json();
        if (postData.success) {
          addToast(`AI Logged: "${item.title}" (${currencySymbol}${item.amount.toLocaleString()})`, 'success');
          setAiPrompt('');
          fetchTransactions();
        } else {
          addToast(postData.message || 'Failed to auto-log transaction', 'error');
        }
      } else {
        addToast(data.message || 'AI parsing failed. Try manual entry.', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Error connecting to AI service', 'error');
    } finally {
      setAiParsing(false);
    }
  };

  // AI Advisor Chat Handler
  const handleAiChatSubmit = async (e, customQuery) => {
    if (e) e.preventDefault();
    const queryToUse = customQuery || aiChatQuery;
    if (!queryToUse.trim()) return;

    const userMsg = { sender: 'user', text: queryToUse };
    setAiChatMessages((prev) => [...prev, userMsg]);
    if (!customQuery) setAiChatQuery('');
    setAiChatLoading(true);

    try {
      const res = await fetch(`${API_BASE}/ai/advisor-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({ query: queryToUse, summaryStats: computedStats })
      });
      const data = await res.json();
      if (data.success) {
        setAiChatMessages((prev) => [...prev, { sender: 'ai', text: data.answer }]);
      } else {
        setAiChatMessages((prev) => [...prev, { sender: 'ai', text: data.message || 'Sorry, I am having trouble answering right now.' }]);
      }
    } catch (err) {
      setAiChatMessages((prev) => [...prev, { sender: 'ai', text: 'Network error communicating with AI Advisor.' }]);
    } finally {
      setAiChatLoading(false);
    }
  };
  // Multimodal Receipt OCR Scanner Handler (Gemini Vision)
  const handleReceiptUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      addToast('File size must be under 5MB', 'error');
      return;
    }

    setIsScanningReceipt(true);
    addToast('⚡ Gemini Vision scanning receipt image...', 'info');

    const formData = new FormData();
    formData.append('receipt', file);

    try {
      const headers = { ...getAuthHeaders() };
      delete headers['Content-Type']; // Crucial: Remove application/json so browser sets multipart/form-data boundary automatically

      const targetUrl = `${API_BASE}/ai/scan-receipt`;
      console.log('Uploading receipt to:', targetUrl);

      const res = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: formData
      });

      let data;
      try {
        data = await res.json();
      } catch (jsonErr) {
        throw new Error(`Server at ${targetUrl} returned HTTP ${res.status}`);
      }

      if (res.ok && data.success && data.data) {
        // Pre-fill Transaction Form state (always a new entry, never an edit)
        setEditingTransaction(null);
        setFormDescription('');
        setFormTitle(data.data.title || 'Scanned Receipt');
        setFormAmount(data.data.amount ? String(data.data.amount) : '');
        setFormCategory(data.data.category || 'Shopping');
        setFormType(data.data.type || 'expense');
        if (data.data.date) setFormDate(data.data.date);

        // Open Add Transaction Modal for user confirmation
        setShowAddModal(true);
        addToast(`✨ Receipt parsed! Pre-filled ${data.data.title} (${currencySymbol}${data.data.amount})`, 'success');
      } else {
        addToast(data?.message || `Server error (${res.status})`, 'error');
      }
    } catch (err) {
      console.error('Receipt Scan Error:', err);
      addToast(`Notice: ${err.message}`, 'error');
    } finally {
      setIsScanningReceipt(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };
  // Export Transactions as CSV Statement
  const exportCSV = () => {
    if (filteredTransactions.length === 0) {
      addToast('No transaction data to export', 'error');
      return;
    }
    const cell = (value) => {
      const text = String(value ?? '');
      return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
    };
    const headers = ['Date', 'Title', 'Type', 'Category', `Amount (${currencySymbol})`, 'Description'];
    const rows = filteredTransactions.map((t) => [
      new Date(t.date).toISOString().split('T')[0],
      cell(t.title),
      t.type,
      cell(t.category),
      t.amount,
      cell(t.description)
    ]);

    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `FinFlow_Statement_${toISODate()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast('Downloaded CSV Financial Statement', 'success');
  };

  useEffect(() => {
    fetchTransactions();
    getBudgets();
    fetchSubscriptions();
    fetchGoals();
    fetchDbStatus();
  }, [authToken]);

  const changeFormType = (type) => {
    setFormType(type);
    setFormCategory(type === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0]);
  };

  // Open modal for editing
  const handleOpenEdit = (t) => {
    setEditingTransaction(t);
    setFormTitle(t.title);
    setFormAmount(t.amount);
    setFormType(t.type);
    setFormCategory(t.category);
    setFormDate(new Date(t.date).toISOString().split('T')[0]);
    setFormDescription(t.description || '');
    setShowAddModal(true);
  };

  // Open modal for adding
  const handleOpenAdd = () => {
    setEditingTransaction(null);
    setFormTitle('');
    setFormAmount('');
    setFormType('expense');
    setFormCategory(EXPENSE_CATEGORIES[0]);
    setFormDate(toISODate());
    setFormDescription('');
    setShowAddModal(true);
  };

  // Submit add/edit form
  const handleSubmitTransaction = async (e) => {
    e.preventDefault();
    if (!formTitle || !formAmount || !formCategory || !formDate) {
      addToast('Please fill out all required fields', 'error');
      return;
    }

    const payload = {
      title: formTitle,
      amount: parseFloat(formAmount),
      type: formType,
      category: formCategory,
      date: formDate,
      description: formDescription
    };

    try {
      let url = `${API_BASE}/expenses`;
      let method = 'POST';

      if (editingTransaction) {
        url = `${API_BASE}/expenses/${editingTransaction._id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        addToast(
          editingTransaction 
            ? 'Transaction updated successfully' 
            : 'Transaction added successfully', 
          'success'
        );
        setShowAddModal(false);
        fetchTransactions();
      } else {
        addToast(data.message || 'Operation failed', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error, try again', 'error');
    }
  };

  // Delete transaction
  const handleDeleteTransaction = async (id) => {
    if (!(await confirm({ title: 'Delete transaction?', description: 'Are you sure you want to delete this transaction?' }))) return;
    try {
      const res = await fetch(`${API_BASE}/expenses/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        addToast('Transaction deleted successfully', 'success');
        fetchTransactions();
      } else {
        addToast(data.message || 'Failed to delete transaction', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error, try again', 'error');
    }
  };

  // Submit budget
  const handleSubmitBudget = async (e) => {
    e.preventDefault();
    if (!budgetLimit || parseFloat(budgetLimit) < 0) {
      addToast('Please enter a valid budget limit', 'error');
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/budgets`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          category: budgetCategory,
          limit: parseFloat(budgetLimit)
        })
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Budget set for ${budgetCategory}`, 'success');
        setBudgetLimit('');
        setShowBudgetModal(false);
        getBudgets();
      } else {
        addToast(data.message || 'Failed to set budget', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error, try again', 'error');
    }
  };

  // Clear/delete budget
  const handleDeleteBudget = async (id, category) => {
    try {
      const res = await fetch(`${API_BASE}/budgets/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        addToast(`Budget removed for ${category}`, 'success');
        getBudgets();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit add/edit subscription
  const handleSubmitSubscription = async (e) => {
    e.preventDefault();
    if (!subTitle || !subAmount || !subCycle || !subCategory || !subDueDate) {
      addToast('Please fill out all required fields', 'error');
      return;
    }

    const payload = {
      title: subTitle,
      amount: parseFloat(subAmount),
      billingCycle: subCycle,
      category: subCategory,
      nextDueDate: subDueDate,
      status: editingSub ? editingSub.status : 'active'
    };

    try {
      let url = `${API_BASE}/subscriptions`;
      let method = 'POST';

      if (editingSub) {
        url = `${API_BASE}/subscriptions/${editingSub._id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        addToast(
          editingSub 
            ? 'Subscription updated successfully' 
            : 'Subscription added successfully', 
          'success'
        );
        setShowSubModal(false);
        fetchSubscriptions();
      } else {
        addToast(data.message || 'Operation failed', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error, try again', 'error');
    }
  };

  // Delete subscription
  const handleDeleteSubscription = async (id) => {
    if (!(await confirm({ title: 'Delete subscription?', description: 'Are you sure you want to delete this subscription?' }))) return;
    try {
      const res = await fetch(`${API_BASE}/subscriptions/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        addToast('Subscription deleted', 'success');
        fetchSubscriptions();
      } else {
        addToast(data.message || 'Failed to delete', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error, try again', 'error');
    }
  };

  // Toggle status (active/paused)
  const handleToggleSubscriptionStatus = async (sub) => {
    const newStatus = sub.status === 'active' ? 'paused' : 'active';
    try {
      const res = await fetch(`${API_BASE}/subscriptions/${sub._id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        addToast(`Subscription ${newStatus === 'active' ? 'activated' : 'paused'}`, 'success');
        fetchSubscriptions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Open modal for adding sub
  const handleOpenAddSub = () => {
    setEditingSub(null);
    setSubTitle('');
    setSubAmount('');
    setSubCycle('monthly');
    setSubCategory('Entertainment');
    setSubDueDate(toISODate());
    setShowSubModal(true);
  };

  // Open modal for editing sub
  const handleOpenEditSub = (sub) => {
    setEditingSub(sub);
    setSubTitle(sub.title);
    setSubAmount(sub.amount);
    setSubCycle(sub.billingCycle);
    setSubCategory(sub.category);
    setSubDueDate(new Date(sub.nextDueDate).toISOString().split('T')[0]);
    setShowSubModal(true);
  };

  // Add Sample Data (Resume wow factor)
  const handleAddSampleData = async () => {
    setLoading(true);
    // Spread over the current month, so monthly budgets have something to show
    const today = new Date();
    const daysAgo = (n) => toISODate(new Date(today.getFullYear(), today.getMonth(), Math.max(1, today.getDate() - n)));
    const sampleTransactions = [
      { title: 'Monthly Salary', amount: 85000, type: 'income', category: 'Salary', date: daysAgo(8), description: 'Main job payroll' },
      { title: 'Apartment Rent', amount: 15000, type: 'expense', category: 'Rent', date: daysAgo(7), description: 'Monthly rent payment' },
      { title: 'Gourmet Dinner', amount: 1200, type: 'expense', category: 'Food', date: daysAgo(5), description: 'Dinner with friends' },
      { title: 'Freelance Web Design', amount: 20000, type: 'income', category: 'Freelance', date: daysAgo(4), description: 'Portfolio landing page UI' },
      { title: 'Electricity & Internet', amount: 2400, type: 'expense', category: 'Utilities', date: daysAgo(3), description: 'Broadband + power' },
      { title: 'Petrol refuel', amount: 1800, type: 'expense', category: 'Travel', date: daysAgo(2), description: 'Car tank full' },
      { title: 'Movie Night & Snacks', amount: 950, type: 'expense', category: 'Entertainment', date: daysAgo(1), description: 'Watched sci-fi flick' },
      { title: 'Sneakers Purchase', amount: 4500, type: 'expense', category: 'Shopping', date: daysAgo(0), description: 'New running shoes' }
    ];

    const sampleBudgets = [
      { category: 'Food', limit: 8000 },
      { category: 'Utilities', limit: 5000 },
      { category: 'Entertainment', limit: 4000 },
      { category: 'Travel', limit: 6000 }
    ];

    const sampleSubs = [
      { title: 'Spotify Premium', amount: 119, billingCycle: 'monthly', category: 'Entertainment', nextDueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'active' },
      { title: 'Netflix Premium', amount: 649, billingCycle: 'monthly', category: 'Entertainment', nextDueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'active' },
      { title: 'Gym Membership', amount: 1500, billingCycle: 'monthly', category: 'Other', nextDueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'active' },
      { title: 'AWS Cloud Hosting', amount: 450, billingCycle: 'monthly', category: 'Utilities', nextDueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'active' }
    ];

    const sampleGoals = [
      { title: 'Emergency Fund', targetAmount: 50000, currentAmount: 15000, targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], category: 'Emergency' },
      { title: 'New Macbook Pro', targetAmount: 120000, currentAmount: 45000, targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], category: 'Gadgets' },
      { title: 'Goa Vacation', targetAmount: 25000, currentAmount: 18000, targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], category: 'Travel' }
    ];

    try {
      const batches = [['expenses', sampleTransactions], ['budgets', sampleBudgets], ['subscriptions', sampleSubs], ['goals', sampleGoals]];
      for (const [path, items] of batches) {
        for (const item of items) {
          const res = await fetch(`${API_BASE}/${path}`, { method: 'POST', headers: getAuthHeaders(), body: JSON.stringify(item) });
          if (!res.ok) throw new Error(`Demo ${path} failed with ${res.status}`);
        }
      }
      addToast('Loaded mock financial database!', 'success');
    } catch (err) {
      console.error(err);
      addToast('Error inserting sample data', 'error');
    } finally {
      fetchTransactions();
      getBudgets();
      fetchSubscriptions();
      fetchGoals();
    }
  };

  // Export database as JSON backup
  const exportJSON = () => {
    const dataStr = JSON.stringify({ transactions, budgets, subscriptions, goals }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `FinFlow_Backup_${toISODate()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    addToast('Downloaded database JSON backup', 'success');
    setShowProfileMenu(false);
  };

  // Reset database (wipes all records)
  const handleResetDatabase = async () => {
    if (!(await confirm({ title: 'Delete all data?', description: 'WARNING: This will delete all transactions, budgets, subscriptions and goals permanently! Are you sure?', actionLabel: 'Delete everything' }))) return;
    try {
      const res = await fetch(`${API_BASE}/reset`, { method: 'DELETE', headers: getAuthHeaders() });
      const data = await res.json();
      if (data.success) {
        addToast('Database wiped successfully', 'success');
        fetchTransactions();
        getBudgets();
        fetchSubscriptions();
        fetchGoals();
        setShowProfileMenu(false);
      } else {
        addToast('Failed to wipe database', 'error');
      }
    } catch (err) {
      console.error(err);
      addToast('Network error, try again', 'error');
    }
  };

  // Computations
  const computedStats = useMemo(() => {
    let income = 0;
    let expenses = 0;
    transactions.forEach((t) => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expenses += t.amount;
      }
    });
    return {
      income,
      expenses,
      balance: income - expenses
    };
  }, [transactions]);

  // Calculate FinFlow Horizon Wealth Forecast
  const wealthForecast = useMemo(() => {
    const extraP = Number(forecastMonthlyExtra) || 0;
    const monthlyExpenses = computedStats.expenses || 0;
    const cutSavings = monthlyExpenses * ((Number(forecastCutPercent) || 0) / 100);
    const totalP = extraP + cutSavings;

    const ratePct = Number(forecastReturnRate) || 0;
    const r = (ratePct / 100) / 12;

    const calcFV = (months) => {
      if (totalP <= 0) return 0;
      if (r <= 0) return totalP * months;
      return totalP * ((Math.pow(1 + r, months) - 1) / r);
    };

    const fv1 = Math.round(calcFV(12));
    const fv3 = Math.round(calcFV(36));
    const fv5 = Math.round(calcFV(60));
    const fv10 = Math.round(calcFV(120));

    const totalInvested1 = totalP * 12;
    const interestGained1 = Math.max(0, fv1 - totalInvested1);

    const totalInvested3 = totalP * 36;
    const interestGained3 = Math.max(0, fv3 - totalInvested3);

    const totalInvested5 = totalP * 60;
    const interestGained5 = Math.max(0, fv5 - totalInvested5);

    const totalInvested10 = totalP * 120;
    const interestGained10 = Math.max(0, fv10 - totalInvested10);

    return { fv1, fv3, fv5, fv10, totalP, cutSavings, interestGained1, interestGained3, interestGained5, interestGained10, totalInvested1, totalInvested3, totalInvested5, totalInvested10 };
  }, [forecastMonthlyExtra, forecastReturnRate, forecastCutPercent, computedStats.expenses]);

  // Filters logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesType = filterType === 'all' || t.type === filterType;
      const matchesCategory = filterCategory === 'all' || t.category === filterCategory;
      
      let matchesDate = true;
      if (startDate) {
        matchesDate = matchesDate && new Date(t.date) >= new Date(startDate);
      }
      if (endDate) {
        // Include full day
        matchesDate = matchesDate && new Date(t.date) <= new Date(`${endDate}T23:59:59.999Z`);
      }

      return matchesSearch && matchesType && matchesCategory && matchesDate;
    });
  }, [transactions, searchQuery, filterType, filterCategory, startDate, endDate]);

  // Chart Data: Category Breakdown
  const categoryChartData = useMemo(() => {
    const categoriesMap = {};
    transactions.forEach((t) => {
      if (t.type === 'expense') {
        categoriesMap[t.category] = (categoriesMap[t.category] || 0) + t.amount;
      }
    });

    const labels = Object.keys(categoriesMap);
    const data = Object.values(categoriesMap);

    return {
      labels,
      datasets: [
        {
          label: 'Expenses by Category',
          data,
          backgroundColor: ['#4f46e5', '#0891b2', '#d97706', '#059669', '#9333ea', '#dc2626', '#db2777', '#65a30d', '#64748b']
        }
      ]
    };
  }, [transactions]);

  // Chart Data: Timeline
  const timelineChartData = useMemo(() => {
    // Sort transactions by date ascending for timeline charting
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Group totals by date
    const datesMap = {};
    sorted.forEach((t) => {
      const d = new Date(t.date).toISOString().slice(0, 10);
      if (!datesMap[d]) {
        datesMap[d] = { income: 0, expense: 0 };
      }
      if (t.type === 'income') {
        datesMap[d].income += t.amount;
      } else {
        datesMap[d].expense += t.amount;
      }
    });

    const days = Object.keys(datesMap).slice(-8); // Show last 8 active days
    const labels = days.map((d) => formatDate(d, { month: 'short', day: 'numeric' }));
    const incomeData = days.map((d) => datesMap[d].income);
    const expenseData = days.map((d) => datesMap[d].expense);

    return {
      labels,
      datasets: [
        {
          label: 'Income',
          data: incomeData,
          borderColor: '#059669',
          backgroundColor: 'rgba(5, 150, 105, 0.08)',
          tension: 0.3,
          fill: true
        },
        {
          label: 'Expenses',
          data: expenseData,
          borderColor: '#e11d48',
          backgroundColor: 'rgba(225, 29, 72, 0.08)',
          tension: 0.3,
          fill: true
        }
      ]
    };
  }, [transactions]);

  // Calculate actual category expenses for budgets
  const categoryExpenses = useMemo(() => {
    const totals = {};
    const month = toISODate().slice(0, 7);
    transactions.forEach((t) => {
      if (t.type === 'expense' && new Date(t.date).toISOString().startsWith(month)) {
        totals[t.category] = (totals[t.category] || 0) + t.amount;
      }
    });
    return totals;
  }, [transactions]);

  // AI Smart Insights computation
  const aiInsights = useMemo(() => {
    let score = 85;
    const tips = [];
    const { income, expenses } = computedStats;

    if (transactions.length === 0) {
      return {
        score: 100,
        status: 'Optimal',
        tips: ['Add transactions or load demo data to view personalized AI financial recommendations.']
      };
    }

    if (expenses > income && income > 0) {
      score -= 25;
      tips.push('Deficit Warning: Monthly expenses currently exceed total income. Consider pausing non-essential recurring payments.');
    } else if (income > 0) {
      const savingsRate = Math.round(((income - expenses) / income) * 100);
      if (savingsRate >= 30) {
        score += 10;
        tips.push(`Strong Savings Velocity: You are saving ${savingsRate}% of total income this period!`);
      } else if (savingsRate < 10) {
        score -= 10;
        tips.push(`Savings Rate Notice: Your savings rate is ${savingsRate}%. Target 20%+ for long-term health.`);
      }
    }

    const catTotals = {};
    transactions.forEach(t => {
      if (t.type === 'expense') {
        catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
      }
    });

    const topCategory = Object.keys(catTotals).sort((a, b) => catTotals[b] - catTotals[a])[0];
    if (topCategory && expenses > 0) {
      const pct = Math.round((catTotals[topCategory] / expenses) * 100);
      tips.push(`Top Expense Area: ${topCategory} represents ${pct}% of total spending.`);
    }

    const activeSubCount = subscriptions.filter(s => s.status === 'active').length;
    if (activeSubCount > 0) {
      tips.push(`Recurring Liabilities: ${activeSubCount} active auto-debit payments are actively scheduled.`);
    }

    const clampedScore = Math.min(100, Math.max(40, score));
    let status = 'Excellent';
    if (clampedScore < 60) status = 'Needs Attention';
    else if (clampedScore < 80) status = 'Good';

    return {
      score: clampedScore,
      status,
      tips
    };
  }, [computedStats, transactions, subscriptions]);

  const openNewGoal = () => {
    setGoalTitle(''); setGoalTarget(''); setGoalCurrent(''); setGoalCategory('Savings');
    setGoalDate(toISODate());
    setShowGoalModal(true);
  };

  const openDeposit = (goal) => {
    setSelectedGoal(goal);
    setDepositAmount('');
    setShowDepositModal(true);
  };

  const openEditProfile = () => {
    setEditProfileName(currentUser ? currentUser.name : '');
    setShowEditProfileModal(true);
  };

  const navigate = (tab) => {
    setActiveTab(tab);
    setIsSidebarOpen(false);
  };

  const retryLoad = () => {
    setLoading(true);
    fetchTransactions();
    getBudgets();
    fetchSubscriptions();
    fetchGoals();
    fetchDbStatus();
  };

  const renderView = () => {
    switch (activeTab) {
      case 'transactions':
        return (
          <Transactions
            currencySymbol={currencySymbol} transactions={filteredTransactions} totalCount={transactions.length}
            searchQuery={searchQuery} setSearchQuery={setSearchQuery}
            filterType={filterType} setFilterType={setFilterType}
            filterCategory={filterCategory} setFilterCategory={setFilterCategory}
            startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate}
            onExport={exportCSV} onAdd={handleOpenAdd} onEdit={handleOpenEdit} onDelete={handleDeleteTransaction}
          />
        );
      case 'budgets':
        return (
          <Budgets
            currencySymbol={currencySymbol} budgets={budgets} categoryExpenses={categoryExpenses}
            budgetCategory={budgetCategory} setBudgetCategory={setBudgetCategory}
            budgetLimit={budgetLimit} setBudgetLimit={setBudgetLimit}
            onSubmit={handleSubmitBudget} onDelete={handleDeleteBudget}
          />
        );
      case 'subscriptions':
        return (
          <Subscriptions
            currencySymbol={currencySymbol} subscriptions={subscriptions}
            onAdd={handleOpenAddSub} onEdit={handleOpenEditSub}
            onDelete={handleDeleteSubscription} onToggle={handleToggleSubscriptionStatus}
          />
        );
      case 'goals':
        return (
          <Goals
            currencySymbol={currencySymbol} goals={goals}
            onNew={openNewGoal} onCreateFirst={openNewGoal}
            onDeposit={openDeposit} onDelete={handleDeleteGoal}
          />
        );
      case 'forecaster':
        return (
          <Forecaster
            currencySymbol={currencySymbol} forecast={wealthForecast}
            monthlyExtra={forecastMonthlyExtra} setMonthlyExtra={setForecastMonthlyExtra}
            returnRate={forecastReturnRate} setReturnRate={setForecastReturnRate}
            cutPercent={forecastCutPercent} setCutPercent={setForecastCutPercent}
          />
        );
      case 'profile':
        return (
          <Profile
            currentUser={currentUser} currencySymbol={currencySymbol} stats={computedStats}
            transactions={transactions} goals={goals} insights={aiInsights}
            categoryChartData={categoryChartData} onEditProfile={openEditProfile}
          />
        );
      default:
        return (
          <>
            <PageHeader {...PAGE_META.dashboard} />
            <div className="mb-4 space-y-2 empty:hidden">
              <Reminders
                currencySymbol={currencySymbol} budgets={budgets} categoryExpenses={categoryExpenses}
                subscriptions={subscriptions} showBudgets={alertBudgetWarnings} showSubscriptions={alertSubReminders}
              />
            </div>
            <Dashboard
              currencySymbol={currencySymbol} stats={computedStats} transactions={transactions}
              budgets={budgets} categoryExpenses={categoryExpenses}
              categoryChartData={categoryChartData} timelineChartData={timelineChartData} insights={aiInsights}
              aiPrompt={aiPrompt} setAiPrompt={setAiPrompt} aiParsing={aiParsing} onAiParse={handleAiParsePrompt}
              fileInputRef={fileInputRef} isScanningReceipt={isScanningReceipt} onReceiptUpload={handleReceiptUpload}
              onOpenChat={() => setShowAiChatModal(true)} onAddTransaction={handleOpenAdd}
              onSetLimit={() => setShowBudgetModal(true)}
            />
          </>
        );
    }
  };

  return (
    <div className="min-h-screen">
      <Sidebar
        open={isSidebarOpen} onOpenChange={setIsSidebarOpen}
        activeTab={activeTab} onNavigate={navigate} dbStatus={dbStatus}
      />

      <div className="lg:pl-64">
        <Header
          title={PAGE_META[activeTab].title}
          currentUser={currentUser}
          showDemoButton={!currentUser && transactions.length === 0}
          onLoadDemo={handleAddSampleData}
          onSignIn={() => openAuthModal('login')}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          menuOpen={showProfileMenu} onMenuOpenChange={setShowProfileMenu}
          onProfile={() => setActiveTab('profile')}
          onSettings={() => setShowSettingsModal(true)}
          onDeleteAccount={handleResetDatabase}
          onLogout={handleLogout}
        />

        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          {loadError && !loading && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle />
              <AlertTitle>Couldn&apos;t reach the server</AlertTitle>
              <AlertDescription>
                <p>Your data could not be loaded. Check that the API is running, then try again.</p>
                <Button variant="outline" size="sm" className="mt-2" onClick={retryLoad}><RotateCcw /> Retry</Button>
              </AlertDescription>
            </Alert>
          )}

          {loading ? (
            <div role="status" aria-label="Loading financial metrics" className="space-y-4">
              <Skeleton className="h-12 w-72" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Skeleton className="h-28" /><Skeleton className="h-28" /><Skeleton className="h-28" />
              </div>
              <Skeleton className="h-72" />
            </div>
          ) : (
            <div key={activeTab} className="animate-in fade-in-0 duration-200">{renderView()}</div>
          )}
        </main>
      </div>

      <TransactionDialog
        open={showAddModal} onClose={() => setShowAddModal(false)} editing={!!editingTransaction}
        currencySymbol={currencySymbol} onSubmit={handleSubmitTransaction}
        title={formTitle} setTitle={setFormTitle} amount={formAmount} setAmount={setFormAmount}
        type={formType} setType={changeFormType} category={formCategory} setCategory={setFormCategory}
        date={formDate} setDate={setFormDate} description={formDescription} setDescription={setFormDescription}
      />

      <BudgetDialog
        open={showBudgetModal} onClose={() => setShowBudgetModal(false)} currencySymbol={currencySymbol}
        category={budgetCategory} setCategory={setBudgetCategory}
        limit={budgetLimit} setLimit={setBudgetLimit} onSubmit={handleSubmitBudget}
      />

      <SubscriptionDialog
        open={showSubModal} onClose={() => setShowSubModal(false)} editing={!!editingSub}
        currencySymbol={currencySymbol} onSubmit={handleSubmitSubscription}
        title={subTitle} setTitle={setSubTitle} amount={subAmount} setAmount={setSubAmount}
        cycle={subCycle} setCycle={setSubCycle} category={subCategory} setCategory={setSubCategory}
        dueDate={subDueDate} setDueDate={setSubDueDate}
      />

      <AuthDialog
        open={showAuthModal} onClose={() => setShowAuthModal(false)} mode={authMode} onModeChange={openAuthModal}
        error={authError} loading={authLoading} onSubmit={handleAuthSubmit}
        name={authName} setName={setAuthName} email={authEmail} setEmail={setAuthEmail}
        password={authPassword} setPassword={setAuthPassword}
      />

      <NewGoalDialog
        open={showGoalModal} onClose={() => setShowGoalModal(false)} currencySymbol={currencySymbol}
        onSubmit={handleSubmitGoal}
        title={goalTitle} setTitle={setGoalTitle} target={goalTarget} setTarget={setGoalTarget}
        current={goalCurrent} setCurrent={setGoalCurrent} date={goalDate} setDate={setGoalDate}
        category={goalCategory} setCategory={setGoalCategory}
      />

      <DepositDialog
        open={showDepositModal && !!selectedGoal} onClose={() => setShowDepositModal(false)} goal={selectedGoal}
        currencySymbol={currencySymbol} amount={depositAmount} setAmount={setDepositAmount} onSubmit={handleDepositGoal}
      />

      <EditProfileDialog
        open={showEditProfileModal} onClose={() => setShowEditProfileModal(false)}
        name={editProfileName} setName={setEditProfileName} onSubmit={handleSaveProfile}
      />

      <AiCoachDialog
        open={showAiChatModal} onClose={() => setShowAiChatModal(false)} messages={aiChatMessages}
        loading={aiChatLoading} query={aiChatQuery} setQuery={setAiChatQuery} onSubmit={handleAiChatSubmit}
      />

      <SettingsDialog
        open={showSettingsModal} onClose={handleCloseSettings} onSave={handleSaveSettings}
        currencySymbol={currencySymbol} setCurrencySymbol={setCurrencySymbol} dbConnected={dbStatus.connected}
        onExportJSON={exportJSON} onExportCSV={exportCSV}
        budgetAlerts={alertBudgetWarnings} setBudgetAlerts={setAlertBudgetWarnings}
        subAlerts={alertSubReminders} setSubAlerts={setAlertSubReminders}
      />

      {confirmDialog}
      <Toaster position="bottom-right" />
    </div>
  );
}

export default App;
