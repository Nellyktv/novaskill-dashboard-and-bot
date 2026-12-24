import { Line, LineChart, ResponsiveContainer, XAxis } from 'recharts';

import type { PeriodKey } from '../../../shared/types/report.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { CHART_MARGIN } from '../ReportPage.constants.ts';

import styles from './GrowthChart.module.css';

interface Props {
  period: PeriodKey;
  points: Metrics['series'][number]['points'];
}

interface PointProps {
  cx?: number;
  cy?: number;
  payload?: Props['points'][number];
}

export const GrowthChart = ({ period, points }: Props) => {
  const handlePoint = ({ cx, cy, payload }: PointProps) => {
    if (!payload) return <g />;
    const active = payload.month === period;
    return (
      <g
        key={payload.month}
        transform={`translate(${cx} ${cy})`}
        className={active ? styles.active : styles.point}
      >
        <circle r={active ? 6 : 4} fill="currentColor" />
        <text y="-14" textAnchor="middle" fill="currentColor">
          {payload.value}
        </text>
      </g>
    );
  };

  return (
    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
      <LineChart data={points} margin={CHART_MARGIN}>
        <XAxis dataKey="label" hide />
        <Line
          dataKey="value"
          stroke="var(--muted)"
          strokeWidth={1.5}
          dot={handlePoint}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
