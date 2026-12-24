import { lazy, Suspense } from 'react';

import { t } from '../../../shared/i18n/t.ts';
import type { PeriodKey } from '../../../shared/types/report.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { ChartSkeleton } from './ChartSkeleton.tsx';

import styles from './GrowthChart.module.css';

const GrowthChart = lazy(() =>
  import('./GrowthChart.tsx').then(({ GrowthChart }) => ({ default: GrowthChart })),
);

interface Props {
  period: PeriodKey;
  series: Metrics['series'][number];
}

export const GrowthFigure = ({ period, series }: Props) => (
  <figure className={styles.chart} aria-label={t('chartLabel', { label: series.label })}>
    <figcaption>
      {series.label}
      <strong>{series.growth}</strong>
    </figcaption>
    <div className={styles.plot}>
      <Suspense fallback={<ChartSkeleton />}>
        <GrowthChart points={series.points} period={period} />
      </Suspense>
    </div>
    <div className={styles.months}>
      {series.points.map(({ month, label, short }) => (
        <span key={month} className={period === month ? styles.active : undefined}>
          <span className={styles.full}>{label}</span>
          <span className={styles.short}>{short}</span>
        </span>
      ))}
    </div>
  </figure>
);
