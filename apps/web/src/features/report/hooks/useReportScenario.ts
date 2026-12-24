import { useState } from 'react';

import { CURRENT_PERIOD } from '../../../shared/data/novaskill.ts';
import type { FunnelKey, PeriodKey } from '../../../shared/types/report.ts';
import { SLIDER } from '../ReportPage.constants.ts';

export const useReportScenario = () => {
  const [period, setPeriod] = useState<PeriodKey>(CURRENT_PERIOD);
  const [funnel, setFunnel] = useState<FunnelKey>('warm');
  const [managersPerShift, setManagersPerShift] = useState(SLIDER.initial);
  const [isRecommendationOpen, setRecommendationOpen] = useState(false);

  return {
    period,
    setPeriod,
    funnel,
    setFunnel,
    managersPerShift,
    setManagersPerShift,
    isRecommendationOpen,
    openRecommendation: () => setRecommendationOpen(true),
    closeRecommendation: () => setRecommendationOpen(false),
  };
};
