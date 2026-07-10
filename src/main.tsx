import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initializeDatabase } from './db/initialize';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './components/Toast';

async function bootstrap(): Promise<void> {
  await initializeDatabase();
  const root = document.getElementById('root');
  if (!root) throw new Error('ไม่พบ root element');
  ReactDOM.createRoot(root).render(<React.StrictMode><ErrorBoundary><ToastProvider><App/></ToastProvider></ErrorBoundary></React.StrictMode>);
}

void bootstrap();
