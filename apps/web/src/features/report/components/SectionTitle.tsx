import type { ReactNode } from 'react';

import { t } from '../../../shared/i18n/t.ts';
import { SECTION_NUMBERS } from '../ReportPage.constants.ts';

import styles from './SectionTitle.module.css';

interface Props {
  name: keyof typeof SECTION_NUMBERS;
  children?: ReactNode;
}

export const SectionTitle = ({ name, children }: Props) => {
  const isDecision = name === 'decision';
  return (
    <div className={isDecision ? styles.kicker : styles.heading}>
      <div className={styles.title}>
        <span className={styles.number}>{SECTION_NUMBERS[name]}</span>
        {isDecision ? <span>{t(name)}</span> : <h2>{t(name)}</h2>}
      </div>
      {children}
    </div>
  );
};
