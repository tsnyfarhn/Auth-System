import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from './providers/AuthProvider.tsx';
import { ToastProvider } from './contexts/Toast/ToastProvider.tsx';
import App from './app/App.tsx';
import './styles/index.css';
import './styles/animation.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </AuthProvider>
  </StrictMode>,
);
