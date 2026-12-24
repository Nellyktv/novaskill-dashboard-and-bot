import { t } from '../../../shared/i18n/t.ts';
import type { FunnelKey } from '../../../shared/types/report.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { FUNNEL_OPTIONS } from '../ReportPage.constants.ts';
import { SectionTitle } from './SectionTitle.tsx';
import { Segments } from './Segments.tsx';

import styles from './Funnel.module.css';

interface Props {
  metrics: Metrics;
  funnel: FunnelKey;
  onChange: (next: FunnelKey) => void;
}

export const Funnel = ({ metrics, funnel, onChange }: Props) => (
  <section>
    <SectionTitle name="funnel">
      <Segments options={FUNNEL_OPTIONS} label="channel" selected={funnel} onChange={onChange} />
    </SectionTitle>
    <div aria-live="polite">
      <h3>{t(`${funnel}Start`, metrics.conversion)}</h3>
      <dl className={styles.stages}>
        {metrics.stages.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd key={value}>
              <div className={styles.track}>
                <div style={{ width: `${value}%` }} />
              </div>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
    <p>{t('conversion', metrics.conversion)}</p>
  </section>
);
