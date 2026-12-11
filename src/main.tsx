import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerQuickEmiElement } from './quick-emi-element';
import App from './App';

registerQuickEmiElement();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
