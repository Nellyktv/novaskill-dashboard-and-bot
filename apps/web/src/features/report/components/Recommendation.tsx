import { useEffect, useRef, type MouseEvent } from 'react';

import { t } from '../../../shared/i18n/t.ts';
import type { Metrics } from '../hooks/useReportMetrics.ts';
import { STEP_KEYS } from '../ReportPage.constants.ts';

import styles from './Recommendation.module.css';

interface Props {
  decision: Metrics['decision'];
  onClose: () => void;
}

export const Recommendation = ({ decision, onClose }: Props) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement) trigger.focus();
    };
  }, []);

  const handleBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      onCancel={onClose}
      onClick={handleBackdrop}
      aria-labelledby="recommendation"
    >
      <div className={styles.content}>
        <button aria-label={t('close')} onClick={onClose}>
          <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
            <path d="m4 4 16 16M4 20 20 4" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <h2 id="recommendation">{t('recommendation')}</h2>
        <p>{t('reason', decision)}</p>
        <p>{t('plan', decision)}</p>
        <p>{t('peaks', decision)}</p>
        <h3>{t('pilot')}</h3>
        <ol>
          {STEP_KEYS.map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ol>
        <p className={styles.success}>{t('success', decision)}</p>
      </div>
    </dialog>
  );
};
