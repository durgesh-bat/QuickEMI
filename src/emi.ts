export type TenureUnit = 'months' | 'years';
export type CurrencyCode = 'INR' | 'USD' | 'EUR';

export interface EmiInputs {
  amount: string;
  rate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface ValidationErrors {
  amount?: string;
  rate?: string;
  tenure?: string;
}

export interface EmiResult {
  principal: number;
  annualRate: number;
  months: number;
  emi: number;
  totalInterest: number;
  totalPayable: number;
}

export const LIMITS = {
  minAmount: 1_000,
  maxAmount: 100_000_000,
  minRate: 0,
  maxRate: 50,
  minMonths: 1,
  maxMonths: 360,
} as const;

const LOCALE_BY_CURRENCY: Record<CurrencyCode, string> = {
  INR: 'en-IN',
  USD: 'en-US',
  EUR: 'de-DE',
};

function parseStrictNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export function validateInputs(inputs: EmiInputs): {
  errors: ValidationErrors;
  parsed: { principal: number; annualRate: number; months: number } | null;
} {
  const errors: ValidationErrors = {};

  const principal = parseStrictNumber(inputs.amount);
  if (principal === null) {
    errors.amount = 'Enter a valid loan amount';
  } else if (principal < LIMITS.minAmount || principal > LIMITS.maxAmount) {
    errors.amount = `Amount must be between ${LIMITS.minAmount.toLocaleString('en-US')} and ${LIMITS.maxAmount.toLocaleString('en-US')}`;
  }

  const annualRate = parseStrictNumber(inputs.rate);
  if (annualRate === null) {
    errors.rate = 'Enter a valid interest rate';
  } else if (annualRate < LIMITS.minRate || annualRate > LIMITS.maxRate) {
    errors.rate = `Rate must be between ${LIMITS.minRate}% and ${LIMITS.maxRate}%`;
  }

  const tenureRaw = parseStrictNumber(inputs.tenure);
  const maxTenure = inputs.tenureUnit === 'years' ? LIMITS.maxMonths / 12 : LIMITS.maxMonths;
  if (tenureRaw === null) {
    errors.tenure = 'Enter a valid tenure';
  } else if (!Number.isInteger(tenureRaw)) {
    errors.tenure = `Tenure must be a whole number of ${inputs.tenureUnit}`;
  } else if (tenureRaw < 1 || tenureRaw > maxTenure) {
    errors.tenure = `Tenure must be between 1 and ${maxTenure} ${inputs.tenureUnit}`;
  }

  if (Object.keys(errors).length > 0 || principal === null || annualRate === null || tenureRaw === null) {
    return { errors, parsed: null };
  }

  const months = inputs.tenureUnit === 'years' ? tenureRaw * 12 : tenureRaw;
  return {
    errors,
    parsed: { principal, annualRate, months },
  };
}

export function calculateEmi(principal: number, annualRate: number, months: number): EmiResult {
  if (annualRate === 0) {
    const emi = principal / months;
    return {
      principal,
      annualRate,
      months,
      emi,
      totalInterest: 0,
      totalPayable: principal,
    };
  }

  const monthlyRate = annualRate / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, months);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayable = emi * months;
  const totalInterest = totalPayable - principal;

  return {
    principal,
    annualRate,
    months,
    emi,
    totalInterest,
    totalPayable,
  };
}

export function formatCurrency(value: number, currency: CurrencyCode = 'INR'): string {
  const locale = LOCALE_BY_CURRENCY[currency] ?? 'en-IN';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function getCurrencySymbol(currency: CurrencyCode = 'INR'): string {
  const parts = new Intl.NumberFormat(LOCALE_BY_CURRENCY[currency] ?? 'en-IN', {
    style: 'currency',
    currency,
  }).formatToParts(0);
  return parts.find((p) => p.type === 'currency')?.value ?? currency;
}
