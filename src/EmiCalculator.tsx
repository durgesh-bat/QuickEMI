import { useEffect, useId, useMemo, useState } from 'react';
import {
  calculateEmi,
  type CurrencyCode,
  type EmiResult,
  formatCurrency,
  getCurrencySymbol,
  LIMITS,
  type TenureUnit,
  validateInputs,
} from './emi';

export interface EmiChangeDetail {
  valid: boolean;
  result: EmiResult | null;
}

export interface EmiCalculatorProps {
  defaultAmount?: number;
  defaultRate?: number;
  defaultTenure?: number;
  defaultTenureUnit?: TenureUnit;
  currency?: CurrencyCode;
  onResultChange?: (detail: EmiChangeDetail) => void;
}

const SLIDER_MAX_AMOUNT = 10_000_000;
const SLIDER_MAX_RATE = 30;

export function EmiCalculator({
  defaultAmount = 500_000,
  defaultRate = 8.5,
  defaultTenure = 60,
  defaultTenureUnit = 'months',
  currency = 'INR',
  onResultChange,
}: EmiCalculatorProps) {
  const baseId = useId();
  const [amount, setAmount] = useState(() => String(defaultAmount));
  const [rate, setRate] = useState(() => String(defaultRate));
  const [tenure, setTenure] = useState(() => String(defaultTenure));
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>(defaultTenureUnit);

  useEffect(() => {
    setAmount(String(defaultAmount));
  }, [defaultAmount]);

  useEffect(() => {
    setRate(String(defaultRate));
  }, [defaultRate]);

  useEffect(() => {
    setTenure(String(defaultTenure));
  }, [defaultTenure]);

  useEffect(() => {
    setTenureUnit(defaultTenureUnit);
  }, [defaultTenureUnit]);

  const { errors, parsed } = useMemo(
    () => validateInputs({ amount, rate, tenure, tenureUnit }),
    [amount, rate, tenure, tenureUnit],
  );

  const result = useMemo(() => {
    if (!parsed) return null;
    return calculateEmi(parsed.principal, parsed.annualRate, parsed.months);
  }, [parsed]);

  useEffect(() => {
    onResultChange?.({
      valid: result !== null,
      result,
    });
  }, [onResultChange, result]);

  const currencySymbol = useMemo(() => getCurrencySymbol(currency), [currency]);
  const maxTenureInUnit = tenureUnit === 'years' ? LIMITS.maxMonths / 12 : LIMITS.maxMonths;

  const sliderAmount = clampNumber(amount, LIMITS.minAmount, SLIDER_MAX_AMOUNT, defaultAmount);
  const sliderRate = clampNumber(rate, LIMITS.minRate, SLIDER_MAX_RATE, defaultRate);
  const sliderTenure = clampNumber(tenure, 1, maxTenureInUnit, tenureUnit === 'years' ? 5 : 60);

  const handleUnitChange = (nextUnit: TenureUnit) => {
    if (nextUnit === tenureUnit) return;
    const numeric = Number(tenure.trim());
    if (Number.isFinite(numeric) && numeric > 0) {
      const converted =
        nextUnit === 'years'
          ? Math.max(1, Math.round(numeric / 12))
          : Math.min(LIMITS.maxMonths, Math.round(numeric * 12));
      setTenure(String(converted));
    }
    setTenureUnit(nextUnit);
  };

  const principalShare =
    result && result.totalPayable > 0 ? (result.principal / result.totalPayable) * 100 : 100;
  const interestShare = 100 - principalShare;

  const amountInputId = `${baseId}-amount`;
  const amountErrorId = `${baseId}-amount-error`;
  const rateInputId = `${baseId}-rate`;
  const rateErrorId = `${baseId}-rate-error`;
  const tenureInputId = `${baseId}-tenure`;
  const tenureErrorId = `${baseId}-tenure-error`;

  return (
    <section className="emi-card" aria-label="Loan EMI Calculator">
      <header className="emi-header">
        <h2 className="emi-title">Loan EMI Calculator</h2>
        <p className="emi-subtitle">Reducing balance</p>
      </header>

      <div className="emi-body">
        <div className="emi-inputs">
          <div className="emi-field">
            <div className="emi-field-top">
              <label className="emi-label" htmlFor={amountInputId}>
                Loan Amount
              </label>
              <div className={`emi-input-wrap${errors.amount ? ' is-invalid' : ''}`}>
                <span className="emi-affix" aria-hidden="true">
                  {currencySymbol}
                </span>
                <input
                  id={amountInputId}
                  className="emi-input has-prefix"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  aria-invalid={Boolean(errors.amount)}
                  aria-describedby={errors.amount ? amountErrorId : undefined}
                />
              </div>
            </div>
            <input
              className="emi-range"
              type="range"
              aria-label="Loan Amount Slider"
              min={LIMITS.minAmount}
              max={SLIDER_MAX_AMOUNT}
              step={1000}
              value={sliderAmount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <div className="emi-range-bounds" aria-hidden="true">
              <span>{formatCurrency(LIMITS.minAmount, currency)}</span>
              <span>{formatCurrency(SLIDER_MAX_AMOUNT, currency)}</span>
            </div>
            {errors.amount && (
              <p id={amountErrorId} className="emi-error" role="alert">
                {errors.amount}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-field-top">
              <label className="emi-label" htmlFor={rateInputId}>
                Interest Rate (p.a.)
              </label>
              <div className={`emi-input-wrap${errors.rate ? ' is-invalid' : ''}`}>
                <input
                  id={rateInputId}
                  className="emi-input has-suffix"
                  type="text"
                  inputMode="decimal"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  aria-invalid={Boolean(errors.rate)}
                  aria-describedby={errors.rate ? rateErrorId : undefined}
                />
                <span className="emi-affix" aria-hidden="true">
                  %
                </span>
              </div>
            </div>
            <input
              className="emi-range"
              type="range"
              aria-label="Interest Rate Slider"
              min={LIMITS.minRate}
              max={SLIDER_MAX_RATE}
              step={0.1}
              value={sliderRate}
              onChange={(e) => setRate(e.target.value)}
            />
            <div className="emi-range-bounds" aria-hidden="true">
              <span>{LIMITS.minRate}%</span>
              <span>{SLIDER_MAX_RATE}%</span>
            </div>
            {errors.rate && (
              <p id={rateErrorId} className="emi-error" role="alert">
                {errors.rate}
              </p>
            )}
          </div>

          <div className="emi-field">
            <div className="emi-field-top">
              <label className="emi-label" htmlFor={tenureInputId}>
                Tenure
              </label>
              <div className="emi-tenure-controls">
                <div className={`emi-input-wrap${errors.tenure ? ' is-invalid' : ''}`}>
                  <input
                    id={tenureInputId}
                    className="emi-input has-suffix"
                    type="text"
                    inputMode="numeric"
                    value={tenure}
                    onChange={(e) => setTenure(e.target.value)}
                    aria-invalid={Boolean(errors.tenure)}
                    aria-describedby={errors.tenure ? tenureErrorId : undefined}
                  />
                </div>
                <div className="emi-unit-toggle" role="group" aria-label="Tenure unit">
                  <button
                    type="button"
                    className="emi-unit-btn"
                    aria-pressed={tenureUnit === 'months'}
                    onClick={() => handleUnitChange('months')}
                  >
                    Mo
                  </button>
                  <button
                    type="button"
                    className="emi-unit-btn"
                    aria-pressed={tenureUnit === 'years'}
                    onClick={() => handleUnitChange('years')}
                  >
                    Yr
                  </button>
                </div>
              </div>
            </div>
            <input
              className="emi-range"
              type="range"
              aria-label="Tenure Slider"
              min={1}
              max={maxTenureInUnit}
              step={1}
              value={sliderTenure}
              onChange={(e) => setTenure(e.target.value)}
            />
            <div className="emi-range-bounds" aria-hidden="true">
              <span>1 {tenureUnit === 'years' ? 'yr' : 'mo'}</span>
              <span>
                {maxTenureInUnit} {tenureUnit === 'years' ? 'yrs' : 'mos'}
              </span>
            </div>
            {errors.tenure && (
              <p id={tenureErrorId} className="emi-error" role="alert">
                {errors.tenure}
              </p>
            )}
          </div>
        </div>

        <div className="emi-summary" aria-live="polite">
          <div className="emi-primary-metric">
            <span className="emi-metric-label">Monthly EMI</span>
            <span
              className={`emi-metric-value${result ? '' : ' is-muted'}`}
              data-testid="monthly-emi"
            >
              {result ? formatCurrency(result.emi, currency) : '—'}
            </span>
            {!result && <p className="emi-hint">Fix the highlighted fields to calculate.</p>}
          </div>

          <div className="emi-breakdown">
            <div className="emi-bar" aria-hidden="true">
              <div className="emi-bar-principal" style={{ width: `${principalShare}%` }} />
              <div className="emi-bar-interest" style={{ width: `${interestShare}%` }} />
            </div>

            <dl className="emi-rows">
              <div className="emi-row">
                <dt>
                  <span className="emi-dot emi-dot-principal" aria-hidden="true" />
                  Principal
                </dt>
                <dd data-testid="principal-amount">
                  {result ? formatCurrency(result.principal, currency) : '—'}
                </dd>
              </div>

              <div className="emi-row">
                <dt>
                  <span className="emi-dot emi-dot-interest" aria-hidden="true" />
                  Total Interest
                </dt>
                <dd data-testid="total-interest">
                  {result ? formatCurrency(result.totalInterest, currency) : '—'}
                </dd>
              </div>

              <div className="emi-row emi-row-total">
                <dt>Total Payable</dt>
                <dd data-testid="total-payable">
                  {result ? formatCurrency(result.totalPayable, currency) : '—'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

function clampNumber(raw: string, min: number, max: number, fallback: number): number {
  const num = Number(raw.trim());
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}
