import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { useSettings } from './hooks/useSettings';
import { DashboardPage } from './pages/DashboardPage';
import { PlannerPage } from './pages/PlannerPage';
import { TransactionFormPage } from './pages/TransactionFormPage';
import { CardsPage } from './pages/CardsPage';
import { CardFormPage } from './pages/CardFormPage';
import { CardDetailPage } from './pages/CardDetailPage';
import { MorePage } from './pages/MorePage';
import { ForecastPage } from './pages/ForecastPage';
import { InstallmentsPage } from './pages/InstallmentsPage';
import { InstallmentFormPage } from './pages/InstallmentFormPage';
import { InstallmentDetailPage } from './pages/InstallmentDetailPage';
import { RecurringPage } from './pages/RecurringPage';
import { RecurringFormPage } from './pages/RecurringFormPage';
import { AccountsPage } from './pages/AccountsPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { BackupPage } from './pages/BackupPage';
import { SettingsPage } from './pages/SettingsPage';

function ThemeController() {
  const settings = useSettings();
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => document.documentElement.classList.toggle('dark', settings.themeMode === 'DARK' || (settings.themeMode === 'SYSTEM' && media.matches));
    apply(); media.addEventListener('change', apply); return () => media.removeEventListener('change', apply);
  }, [settings.themeMode]);
  return null;
}

export default function App() {
  return <HashRouter><ThemeController/><Routes><Route element={<AppLayout/>}><Route index element={<DashboardPage/>}/><Route path="planner" element={<PlannerPage/>}/><Route path="add" element={<TransactionFormPage/>}/><Route path="cards" element={<CardsPage/>}/><Route path="cards/new" element={<CardFormPage/>}/><Route path="cards/:id" element={<CardDetailPage/>}/><Route path="cards/:id/edit" element={<CardFormPage/>}/><Route path="more" element={<MorePage/>}/><Route path="forecast" element={<ForecastPage/>}/><Route path="installments" element={<InstallmentsPage/>}/><Route path="installments/new" element={<InstallmentFormPage/>}/><Route path="installments/:id" element={<InstallmentDetailPage/>}/><Route path="recurring" element={<RecurringPage/>}/><Route path="recurring/new" element={<RecurringFormPage/>}/><Route path="recurring/:id/edit" element={<RecurringFormPage/>}/><Route path="accounts" element={<AccountsPage/>}/><Route path="categories" element={<CategoriesPage/>}/><Route path="backup" element={<BackupPage/>}/><Route path="settings" element={<SettingsPage/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Route></Routes></HashRouter>;
}
