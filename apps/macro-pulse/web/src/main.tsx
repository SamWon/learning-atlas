import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@atlas-shared/layout.css';
import '@atlas-shared/notes.css';
import './index.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
