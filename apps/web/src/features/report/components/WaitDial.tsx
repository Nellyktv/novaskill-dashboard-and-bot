import { t } from '../../../shared/i18n/t.ts';
import { MINUTES_PER_HOUR } from '../../../shared/utils/format.ts';
import { DIAL_HOURS, MARKS_PER_HOUR } from '../ReportPage.constants.ts';

import styles from './WaitDial.module.css';

const FULL_TURN = 360;
const MARK_COUNT = DIAL_HOURS * MARKS_PER_HOUR;
const MARKS = Array.from({ length: MARK_COUNT }, (_, index) => ({
  angle: (FULL_TURN * index) / MARK_COUNT,
  major: index % MARKS_PER_HOUR === 0,
}));

interface Props {
  hours: number;
  minutes: number;
}

export const WaitDial = ({ hours, minutes }: Props) => {
  const elapsed = (hours + minutes / MINUTES_PER_HOUR) / DIAL_HOURS;
  const endAngle = FULL_TURN * elapsed;
  return (
    <figure className={styles.dial} aria-label={t('median')}>
      <svg viewBox="-204 -204 408 408" aria-hidden="true">
        <circle r="194" fill="none" stroke="var(--rule)" />
        <circle
          r="194"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          pathLength="1"
          strokeDasharray={`${elapsed} 1`}
          transform="rotate(-90)"
        />
        {MARKS.map(({ angle, major }) => (
          <line
            key={angle}
            x1="0"
            x2="0"
            y1="-183"
            y2={major ? -140 : -155}
            transform={`rotate(${angle})`}
            strokeWidth={major ? 3 : 1.55}
            stroke={angle <= endAngle ? 'currentColor' : 'var(--rule)'}
          />
        ))}
        <circle cy="-194" r="6" transform={`rotate(${endAngle})`} fill="currentColor" />
      </svg>
      <div className={styles.center}>
        <div className={styles.time}>
          <span>{hours}</span> {t('hourUnit')} <span>{minutes}</span> {t('minuteUnit')}
        </div>
        <figcaption>{t('wait')}</figcaption>
      </div>
    </figure>
  );
};
