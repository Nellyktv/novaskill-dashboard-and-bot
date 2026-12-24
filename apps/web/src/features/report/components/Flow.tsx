import { t } from '../../../shared/i18n/t.ts';
import type { PeriodKey } from '../../../shared/types/report.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { PERIOD_OPTIONS } from '../ReportPage.constants.ts';
import { GrowthFigure } from './GrowthFigure.tsx';
import { SectionTitle } from './SectionTitle.tsx';
import { Segments } from './Segments.tsx';

import styles from './Flow.module.css';

interface Props {
  period: PeriodKey;
  metrics: Metrics;
  onChange: (next: PeriodKey) => void;
}

export const Flow = ({ metrics, period, onChange }: Props) => (
  <section>
    <SectionTitle name="flow">
      <Segments options={PERIOD_OPTIONS} selected={period} label="period" onChange={onChange} />
    </SectionTitle>
    <dl className={styles.kpis} aria-live="polite">
      {metrics.kpis.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd key={value}>{value}</dd>
        </div>
      ))}
    </dl>
    <div className={styles.details}>
      {metrics.series.map((series) => (
        <GrowthFigure key={series.key} series={series} period={period} />
      ))}
      <aside>
        <h3>{t('launch')}</h3>
        <p>{t('peakFlow', metrics.launch)}</p>
        <small>{t('ratio', { ratio: metrics.ratio })}</small>
      </aside>
    </div>
  </section>
);
