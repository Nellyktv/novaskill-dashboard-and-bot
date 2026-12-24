import { CHART_MARGIN } from '../ReportPage.constants.ts';

import styles from './ChartSkeleton.module.css';

export const ChartSkeleton = () => (
  <div className={styles.skeleton} aria-busy="true">
    <div className={styles.plot} style={CHART_MARGIN} aria-hidden="true">
      <svg width="100%" height="100%" fill="currentColor" stroke="currentColor">
        <line x2="50%" y1="65%" y2="45%" strokeWidth="3" />
        <line x1="50%" x2="100%" y1="45%" y2="15%" strokeWidth="3" />
        <circle cy="65%" r="4" />
        <circle cx="50%" cy="45%" r="4" />
        <circle cx="100%" cy="15%" r="6" />
      </svg>
    </div>
  </div>
);
