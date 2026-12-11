import { describe, expect, it } from 'vitest';
import { calculateEmi, validateInputs } from './emi';

describe('calculateEmi', () => {
  it('computes monthly EMI and total interest for a standard loan', () => {
    const res = calculateEmi(500_000, 8.5, 60);
    expect(Math.round(res.emi)).toBe(10_258);
    expect(Math.round(res.totalInterest)).toBe(115_496);
    expect(Math.round(res.totalPayable)).toBe(615_496);
  });

  it('handles 0% interest without dividing by zero', () => {
    const res = calculateEmi(120_000, 0, 12);
    expect(res.emi).toBe(10_000);
    expect(res.totalInterest).toBe(0);
    expect(res.totalPayable).toBe(120_000);
  });
});

describe('validateInputs', () => {
  it('converts years to months when valid', () => {
    const { errors, parsed } = validateInputs({
      amount: '250000',
      rate: '9.25',
      tenure: '5',
      tenureUnit: 'years',
    });

    expect(errors).toEqual({});
    expect(parsed).toEqual({
      principal: 250_000,
      annualRate: 9.25,
      months: 60,
    });
  });

  it('rejects empty, out-of-range, and fractional tenure inputs', () => {
    const { errors, parsed } = validateInputs({
      amount: '500',
      rate: '75',
      tenure: '12.5',
      tenureUnit: 'months',
    });

    expect(parsed).toBeNull();
    expect(errors.amount).toMatch(/between/i);
    expect(errors.rate).toMatch(/between/i);
    expect(errors.tenure).toMatch(/whole number/i);
  });

  it('rejects blank inputs', () => {
    const { errors, parsed } = validateInputs({
      amount: '   ',
      rate: '',
      tenure: '',
      tenureUnit: 'months',
    });

    expect(parsed).toBeNull();
    expect(errors.amount).toBeDefined();
    expect(errors.rate).toBeDefined();
    expect(errors.tenure).toBeDefined();
  });
});
