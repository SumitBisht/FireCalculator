import { useState, useMemo } from 'react'
import {
  yearsToFinancialIndependence,
  formatCurrency,
  type FireInputs,
  type FireResult,
} from './fire'
import './App.css'

const DEFAULT_INPUTS: FireInputs = {
  currentSavings: 15_00_000,
  monthlyContribution: 10_000,
  monthlySpending: 50_000,
  annualReturnPercent: 7,
  withdrawalRatePercent: 4,
}

function useFireResult(inputs: FireInputs): FireResult {
  return useMemo(() => yearsToFinancialIndependence(inputs), [
    inputs.currentSavings,
    inputs.monthlyContribution,
    inputs.monthlySpending,
    inputs.annualReturnPercent,
    inputs.withdrawalRatePercent,
  ])
}

function InputRow({
  id,
  label,
  unit,
  value,
  onChange,
  min = 0,
  step = 1,
}: {
  id: string
  label: string
  unit: string
  value: number
  onChange: (v: number) => void
  min?: number
  step?: number
}) {
  return (
    <div className="input-row">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        {unit === '$' && <span className="unit">$</span>}
        <input
          id={id}
          type="number"
          min={min}
          step={step}
          value={value === 0 ? '' : value}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
        />
        {(unit === '%' || unit === '/mo') && <span className="unit">{unit}</span>}
      </div>
    </div>
  )
}

export default function App() {
  const [inputs, setInputs] = useState<FireInputs>(DEFAULT_INPUTS)
  const result = useFireResult(inputs)

  const update = (key: keyof FireInputs) => (value: number) =>
    setInputs((prev) => ({ ...prev, [key]: value }))

  return (
    <div className="app">
      <header className="header">
        <h1 className="title">FIRE Calculator</h1>
        <p className="tagline">Indian Financial Independence, Retire Early</p>
      </header>

      <main className="main">
        <section className="card inputs-card">
          <h2>Your numbers</h2>
          <div className="inputs">
            <div className="input-row input-row-slider">
              <label htmlFor="savings">Current savings</label>
              <div className="slider-column">
                <div className="slider-value">{formatCurrency(inputs.currentSavings)}</div>
                <input
                  id="savings"
                  type="range"
                  min={0}
                  max={20000000}
                  step={100000}
                  value={inputs.currentSavings}
                  onChange={(e) => update('currentSavings')(Number(e.target.value) || 0)}
                />
                <div className="slider-scale">
                  <span>0</span>
                  <span>{formatCurrency(5000000)}</span>
                  <span>{formatCurrency(10000000)}</span>
                  <span>{formatCurrency(20000000)}</span>
                </div>
              </div>
            </div>
            <div className="input-row input-row-slider">
              <label htmlFor="contribution">Monthly contribution</label>
              <div className="slider-column">
                <div className="slider-value">
                  {formatCurrency(inputs.monthlyContribution)}/mo
                </div>
                <input
                  id="contribution"
                  type="range"
                  min={0}
                  max={200000}
                  step={10000}
                  value={inputs.monthlyContribution}
                  onChange={(e) =>
                    update('monthlyContribution')(Number(e.target.value) || 0)
                  }
                />
                <div className="slider-scale">
                  <span>0</span>
                  <span>{formatCurrency(10000)}</span>
                  <span>{formatCurrency(50000)}</span>
                  <span>{formatCurrency(100000)}</span>
                  <span>{formatCurrency(150000)}</span>
                </div>
              </div>
            </div>
            <div className="input-row input-row-slider">
              <label htmlFor="spending">Monthly spending (in retirement)</label>
              <div className="slider-column">
                <div className="slider-value">{formatCurrency(inputs.monthlySpending)}</div>
                <input
                  id="spending"
                  type="range"
                  min={0}
                  max={5_000_000}
                  step={25_000}
                  value={inputs.monthlySpending}
                  onChange={(e) => update('monthlySpending')(Number(e.target.value) || 0)}
                />
                <div className="slider-scale">
                  <span>0</span>
                  <span>{formatCurrency(250000)}</span>
                  <span>{formatCurrency(1200000)}</span>
                  <span>{formatCurrency(3000000)}</span>
                </div>
              </div>
            </div>
            <InputRow
              id="return"
              label="Expected annual return"
              unit="%"
              value={inputs.annualReturnPercent}
              onChange={update('annualReturnPercent')}
              min={0}
              step={0.5}
            />
            <InputRow
              id="withdrawal"
              label="Withdrawal rate (4% rule)"
              unit="%"
              value={inputs.withdrawalRatePercent}
              onChange={update('withdrawalRatePercent')}
              min={1}
              step={0.25}
            />
          </div>
        </section>

        <section className="card results-card">
          <h2>Your FIRE path</h2>
          <div className="fire-number">
            <span className="label">FIRE number (target nest egg)</span>
            <span className="value">{formatCurrency(result.fireNumber)}</span>
            <span className="hint">25× annual spending (12× monthly) at 4% withdrawal</span>
          </div>
          <div className="years-to-fi">
            <span className="label">Years to financial independence</span>
            <span className="value highlight">{result.yearsToFi}</span>
            <span className="hint">
              You could reach FI around <strong>{result.yearReached}</strong>
            </span>
          </div>
          <div className="projection">
            <span className="label">Projection (first 15 years)</span>
            <div className="projection-bars">
              {result.projectedBalanceByYear.slice(0, 16).map(({ year, balance }) => {
                const pct = Math.min(100, (balance / result.fireNumber) * 100)
                return (
                  <div key={year} className="proj-row">
                    <span className="proj-year">{year}</span>
                    <div className="proj-bar-wrap">
                      <div
                        className="proj-bar"
                        style={{ width: `${pct}%` }}
                        title={`${formatCurrency(balance)}`}
                      />
                    </div>
                    <span className="proj-val">{formatCurrency(balance)}</span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>
          Based on the 4% rule: withdraw 4% of your portfolio yearly. This calculator assumes constant
          returns and contributions; real results will vary.
        </p>
      </footer>
    </div>
  )
}
