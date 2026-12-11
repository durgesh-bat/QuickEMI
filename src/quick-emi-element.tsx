import { createRoot, type Root } from 'react-dom/client';
import { EmiCalculator, type EmiChangeDetail } from './EmiCalculator';
import type { CurrencyCode, TenureUnit } from './emi';
import calculatorStyles from './EmiCalculator.css?inline';

const OBSERVED_ATTRIBUTES = ['amount', 'rate', 'tenure', 'tenure-unit', 'currency'] as const;

export class QuickEmiElement extends HTMLElement {
  static get observedAttributes() {
    return OBSERVED_ATTRIBUTES;
  }

  private root: Root | null = null;
  private mountPoint: HTMLDivElement | null = null;

  private readonly handleResultChange = (detail: EmiChangeDetail) => {
    this.dispatchEvent(
      new CustomEvent<EmiChangeDetail>('emi-change', {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  };

  connectedCallback() {
    if (!this.shadowRoot) {
      const shadow = this.attachShadow({ mode: 'open' });
      const styleEl = document.createElement('style');
      styleEl.textContent = calculatorStyles;

      this.mountPoint = document.createElement('div');
      shadow.append(styleEl, this.mountPoint);
    }

    if (this.mountPoint && !this.root) {
      this.root = createRoot(this.mountPoint);
    }

    this.render();
  }

  disconnectedCallback() {
    this.root?.unmount();
    this.root = null;
  }

  attributeChangedCallback() {
    this.render();
  }

  private render() {
    if (!this.root) return;

    const amount = parsePositiveAttr(this.getAttribute('amount'));
    const rate = parseNonNegativeAttr(this.getAttribute('rate'));
    const tenure = parsePositiveAttr(this.getAttribute('tenure'));
    const tenureUnit = parseTenureUnit(this.getAttribute('tenure-unit'));
    const currency = parseCurrency(this.getAttribute('currency'));

    this.root.render(
      <EmiCalculator
        defaultAmount={amount}
        defaultRate={rate}
        defaultTenure={tenure}
        defaultTenureUnit={tenureUnit}
        currency={currency}
        onResultChange={this.handleResultChange}
      />,
    );
  }
}

export function registerQuickEmiElement(tagName = 'quick-emi') {
  if (!customElements.get(tagName)) {
    customElements.define(tagName, QuickEmiElement);
  }
}

function parsePositiveAttr(val: string | null): number | undefined {
  if (val === null) return undefined;
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function parseNonNegativeAttr(val: string | null): number | undefined {
  if (val === null) return undefined;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function parseTenureUnit(val: string | null): TenureUnit | undefined {
  return val === 'years' || val === 'months' ? val : undefined;
}

function parseCurrency(val: string | null): CurrencyCode | undefined {
  return val === 'INR' || val === 'USD' || val === 'EUR' ? val : undefined;
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'quick-emi': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          amount?: string | number;
          rate?: string | number;
          tenure?: string | number;
          'tenure-unit'?: TenureUnit;
          currency?: CurrencyCode;
        },
        HTMLElement
      >;
    }
  }
}
