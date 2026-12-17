import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { LanguageProvider } from './i18n';
import { SiteContentProvider } from './content/SiteContentProvider';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <SiteContentProvider>
        <App />
      </SiteContentProvider>
    </LanguageProvider>
  </StrictMode>
);
