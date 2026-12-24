import { t } from '../../../shared/i18n/t.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { ACTIVITY_KEYS, SPEED_KEYS, TEAM_KEYS } from '../ReportPage.constants.ts';
import { SectionTitle } from './SectionTitle.tsx';

import styles from './Speed.module.css';

interface Props {
  metrics: Metrics;
}

export const Speed = ({ metrics }: Props) => {
  const renderRow = (
    key: (typeof SPEED_KEYS | typeof ACTIVITY_KEYS | typeof TEAM_KEYS)[number],
  ) => (
    <div key={key}>
      <dt>{t(key, metrics.speedParams)}</dt>
      <dd>{metrics.performance[key]}</dd>
    </div>
  );

  return (
    <section>
      <SectionTitle name="speed" />
      <p className={styles.diagnosis}>{t('diagnosis')}</p>
      <div className={styles.columns}>
        <div>
          <h3>{t('response')}</h3>
          <dl>{SPEED_KEYS.map(renderRow)}</dl>
        </div>
        <div>
          <h3>{t('contractor')}</h3>
          <dl>{TEAM_KEYS.map(renderRow)}</dl>
          <small>{t('dailyTeam')}</small>
          <dl>{ACTIVITY_KEYS.map(renderRow)}</dl>
        </div>
      </div>
    </section>
  );
};
