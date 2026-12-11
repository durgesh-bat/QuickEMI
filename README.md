# QuickEMI

A small loan EMI calculator built with React and packaged as a `<quick-emi>` custom element (Web Component). Calculates monthly EMI, total interest, and total payable with inline input validation and Shadow DOM style isolation.

## Usage

### As a Web Component

```html
<quick-emi
  amount="500000"
  rate="8.5"
  tenure="60"
  tenure-unit="months"
  currency="INR"
></quick-emi>
```

Listen for updates via the `emi-change` event:

```js
document.querySelector('quick-emi').addEventListener('emi-change', (e) => {
  console.log(e.detail); // { valid: true, result: { emi, totalInterest, totalPayable, ... } }
});
```

### As a React Component

```tsx
import { EmiCalculator } from './src/EmiCalculator';

<EmiCalculator
  defaultAmount={500000}
  defaultRate={8.5}
  defaultTenure={60}
  defaultTenureUnit="months"
  currency="INR"
/>
```

## Attributes

| Attribute | Default | Notes |
| --- | --- | --- |
| `amount` | `500000` | Principal (`1,000` – `100,000,000`) |
| `rate` | `8.5` | Annual interest rate % (`0` – `50`) |
| `tenure` | `60` | Loan duration (integer) |
| `tenure-unit` | `months` | `months` or `years` (max `360` months / `30` years) |
| `currency` | `INR` | `INR`, `USD`, or `EUR` |

## Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```
