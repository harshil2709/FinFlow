import { Calendar, Compass, FileText, LayoutDashboard, Target, WalletCards } from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: FileText },
  { id: 'budgets', label: 'Category Budgets', icon: WalletCards },
  { id: 'subscriptions', label: 'Subscriptions', icon: Calendar },
  { id: 'goals', label: 'Savings Goals', icon: Target },
  { id: 'forecaster', label: 'Horizon', icon: Compass },
];

export const PAGE_META = {
  dashboard: { title: 'Financial Dashboard', description: 'Real-time overview of your income, expenses, and category budgets' },
  transactions: { title: 'Transaction Log', description: 'View, search, edit, and export your transaction history' },
  budgets: { title: 'Budgets & Limits', description: 'Define limits per expense category to monitor and curb spending' },
  subscriptions: { title: 'Auto-Debit Subscriptions', description: 'Monitor and manage recurring payments and upcoming bills' },
  goals: { title: 'Savings Goals', description: 'Track custom savings milestones, target dates, and deposit progress' },
  forecaster: { title: 'FinFlow Horizon', description: 'Compound growth simulator and long-term wealth planner' },
  profile: { title: 'Profile & Portfolio', description: 'Your profile, transaction analytics, and financial milestones' },
};
