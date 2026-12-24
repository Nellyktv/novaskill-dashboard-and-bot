import { t } from '../../shared/i18n/t.ts';
import { Decision } from './components/Decision.tsx';
import { Flow } from './components/Flow.tsx';
import { Funnel } from './components/Funnel.tsx';
import { Recommendation } from './components/Recommendation.tsx';
import { Speed } from './components/Speed.tsx';
import { Staffing } from './components/Staffing.tsx';
import { ThemeToggle } from './components/ThemeToggle.tsx';
import { Timing } from './components/Timing.tsx';
import { useReportMetrics } from './hooks/useReportMetrics.ts';
import { useReportScenario } from './hooks/useReportScenario.ts';

import styles from './ReportPage.module.css';

export const ReportPage = () => {
  const scenario = useReportScenario();
  const metrics = useReportMetrics(scenario);

  return (
    <div className={styles.page}>
      <header className={styles.masthead}>
        <div className={styles.brand}>
          <svg width="32" height="30" viewBox="0 0 32 30" aria-hidden="true">
            <path fill="currentColor" d="M0 28V2h6l14 17V2h5v26h-6L5 11v17zM28 2h4v26h-4z" />
          </svg>
          {t('brand')}
        </div>
        <span className={styles.subject}>{t('report')}</span>
        <span className={styles.dates}>{t('dates')}</span>
        <ThemeToggle />
      </header>
      <main>
        <Decision decision={metrics.decision} onOpen={scenario.openRecommendation} />
        <Flow metrics={metrics} period={scenario.period} onChange={scenario.setPeriod} />
        <Timing metrics={metrics} />
        <Speed metrics={metrics} />
        <Funnel metrics={metrics} funnel={scenario.funnel} onChange={scenario.setFunnel} />
        <Staffing
          metrics={metrics}
          period={scenario.period}
          onPeriodChange={scenario.setPeriod}
          managers={scenario.managersPerShift}
          onChange={scenario.setManagersPerShift}
        />
      </main>
      <footer className={styles.footer}>{t('sources')}</footer>
      {scenario.isRecommendationOpen && (
        <Recommendation decision={metrics.decision} onClose={scenario.closeRecommendation} />
      )}
    </div>
  );
};
