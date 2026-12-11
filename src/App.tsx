import { useState } from 'react';
import type { CurrencyCode } from './emi';
import './App.css';

export function App() {
  const [currency, setCurrency] = useState<CurrencyCode>('INR');

  return (
    <main className="page">
      <div className="shell">
        <div className="toolbar">
          <span className="brand">QuickEMI</span>
          <label className="currency-picker">
            Currency
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
            </select>
          </label>
        </div>

        <quick-emi
          amount="500000"
          rate="8.5"
          tenure="60"
          tenure-unit="months"
          currency={currency}
        />
      </div>
    </main>
  );
}

export default App;
