import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmiCalculator } from './EmiCalculator';
import { registerQuickEmiElement } from './quick-emi-element';

describe('EmiCalculator', () => {
  it('renders calculated EMI and total interest for default values', () => {
    render(<EmiCalculator />);

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,258');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹1,15,496');
  });

  it('shows validation errors and hides numbers when an input is invalid', () => {
    render(<EmiCalculator />);

    const amountInput = screen.getByLabelText('Loan Amount');
    fireEvent.change(amountInput, { target: { value: '100' } });

    expect(screen.getByRole('alert')).toHaveTextContent(/between/i);
    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('—');
    expect(screen.getByTestId('total-interest')).toHaveTextContent('—');
  });

  it('converts tenure when toggling between months and years', () => {
    render(<EmiCalculator defaultTenure={60} defaultTenureUnit="months" />);

    const tenureInput = screen.getByLabelText('Tenure') as HTMLInputElement;
    expect(tenureInput.value).toBe('60');

    fireEvent.click(screen.getByRole('button', { name: 'Yr' }));
    expect(tenureInput.value).toBe('5');

    fireEvent.click(screen.getByRole('button', { name: 'Mo' }));
    expect(tenureInput.value).toBe('60');
  });
});

describe('<quick-emi> custom element', () => {
  it('mounts inside shadow DOM and renders outputs', async () => {
    registerQuickEmiElement();

    const el = document.createElement('quick-emi');
    el.setAttribute('amount', '100000');
    el.setAttribute('rate', '0');
    el.setAttribute('tenure', '10');
    el.setAttribute('currency', 'USD');

    await act(async () => {
      document.body.appendChild(el);
    });

    await waitFor(() => {
      const emiEl = el.shadowRoot?.querySelector('[data-testid="monthly-emi"]');
      expect(emiEl?.textContent).toBe('$10,000');
    });

    el.remove();
  });
});
