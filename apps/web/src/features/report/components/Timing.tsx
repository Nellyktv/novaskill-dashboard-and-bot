import { t } from '../../../shared/i18n/t.ts';
import { formatTime } from '../../../shared/utils/format.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { DAY_HOURS, DAY_TICKS } from '../ReportPage.constants.ts';
import { SectionTitle } from './SectionTitle.tsx';

import styles from './Timing.module.css';

interface Props {
  metrics: Metrics;
}
const getPosition = (hour: number) => `${(hour / DAY_HOURS) * 100}%`;

export const Timing = ({ metrics }: Props) => (
  <section>
    <SectionTitle name="timing" />
    <div className={styles.summary}>
      <p>
        <strong>{metrics.share}</strong> {t('window', metrics.window)}
      </p>
      <p>{t('week', { days: metrics.days })}</p>
    </div>
    <figure className={styles.timeline} aria-label={t('day')}>
      <div
        className={styles.band}
        style={{
          left: getPosition(metrics.evening.start),
          right: getPosition(DAY_HOURS - metrics.evening.end),
        }}
      >
        <span>{metrics.window.start}</span>
        <span>{metrics.window.end}</span>
      </div>
      {DAY_TICKS.map((hour) => (
        <span className={styles.tick} key={hour} style={{ left: getPosition(hour) }}>
          {formatTime(hour)}
        </span>
      ))}
    </figure>
  </section>
);
