import { t } from '../../../shared/i18n/t.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { DECISION_KPIS } from '../ReportPage.constants.ts';
import { SectionTitle } from './SectionTitle.tsx';
import { WaitDial } from './WaitDial.tsx';

import styles from './Decision.module.css';

interface Props {
  decision: Metrics['decision'];
  onOpen: () => void;
}

export const Decision = ({ decision, onOpen }: Props) => (
  <section className={styles.hero}>
    <div className={styles.copy}>
      <SectionTitle name="decision" />
      <h1>
        {t('verdict')} <em>{t('gradual')}</em>
      </h1>
      <p>{t('insight', decision)}</p>
    </div>
    <WaitDial hours={decision.waitHours} minutes={decision.waitMinutes} />
    <div className={styles.action}>
      <div className={styles.numbers}>
        {DECISION_KPIS.map(({ key, labelKey, detailKey }) => (
          <div key={key}>
            <strong>{decision[key]}</strong>
            <span>
              {t(labelKey)}
              {detailKey && (
                <>
                  <br />
                  {t(detailKey, decision)}
                </>
              )}
            </span>
          </div>
        ))}
      </div>
      <small>{t('current')}</small>
      <button onClick={onOpen} aria-haspopup="dialog">
        <svg
          width="19"
          height="20"
          viewBox="0 0 19 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M2 1.5h10l5 5v12H2zM12 2v5h5M5 10h9M5 14h6" />
        </svg>
        {t('open')}
      </button>
    </div>
  </section>
);
