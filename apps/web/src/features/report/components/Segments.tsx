import { t, type TextKey } from '../../../shared/i18n/t.ts';
import type { Option } from '../ReportPage.constants.ts';

import styles from './Segments.module.css';

interface Props<T extends string | number> {
  options: readonly Option<T>[];
  selected: T;
  label: TextKey;
  onChange: (next: T) => void;
}

export const Segments = <T extends string | number>({
  options,
  selected,
  label,
  onChange,
}: Props<T>) => (
  <div role="group" aria-label={t(label)} className={styles.segments}>
    {options.map(({ key, labelKey, params }) => {
      const isPreset = typeof key === 'number';
      const caption = t(labelKey, params);

      return (
        <button
          key={key}
          className={isPreset ? styles.preset : undefined}
          aria-label={isPreset ? t('preset', { label: caption, value: key }) : undefined}
          aria-pressed={key === selected}
          onClick={() => onChange(key)}
        >
          {isPreset && <span className={styles.value}>{key}</span>}
          {caption}
        </button>
      );
    })}
  </div>
);
