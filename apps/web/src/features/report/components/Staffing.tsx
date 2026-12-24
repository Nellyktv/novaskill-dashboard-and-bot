import type { ChangeEvent } from 'react';

import { t } from '../../../shared/i18n/t.ts';
import type { PeriodKey } from '../../../shared/types/report.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { PERIOD_OPTIONS, SLIDER } from '../ReportPage.constants.ts';
import { SectionTitle } from './SectionTitle.tsx';
import { Segments } from './Segments.tsx';

import styles from './Staffing.module.css';

interface Props {
  metrics: Metrics;
  managers: number;
  period: PeriodKey;
  onChange: (next: number) => void;
  onPeriodChange: (next: PeriodKey) => void;
}

export const Staffing = ({ metrics, managers, period, onChange, onPeriodChange }: Props) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.target.valueAsNumber);
  const { load, status, hint, staff, model, shiftOptions } = metrics;
  return (
    <section>
      <SectionTitle name="scenario">
        <Segments
          options={PERIOD_OPTIONS}
          selected={period}
          label="period"
          onChange={onPeriodChange}
        />
      </SectionTitle>
      <div className={styles.layout}>
        <div>
          <label htmlFor="managers">
            {t('shift')}
            <strong>{managers}</strong>
          </label>
          <Segments options={shiftOptions} selected={managers} label="shift" onChange={onChange} />
          <input
            type="range"
            id="managers"
            min={SLIDER.min}
            max={SLIDER.max}
            step={SLIDER.step}
            value={managers}
            aria-valuetext={t('amount', { value: managers })}
            onChange={handleChange}
          />
          <div className={styles.limits}>
            <span>{SLIDER.min}</span>
            <span>{SLIDER.max}</span>
          </div>
          <small>{t('now', metrics.performance)}</small>
          <output key={load} htmlFor="managers" className={styles[status]}>
            <span>
              <strong>{load}</strong>
              {t('load')}
            </span>
            <b>{t(status)}</b> {hint}
          </output>
        </div>
        <dl aria-live="polite">
          {staff.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd key={value}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={styles.notes}>
        <h3>{t('assumptions')}</h3>
        <p>{t('model', model)}</p>
        <p>{t('footnote', model)}</p>
      </div>
    </section>
  );
};
