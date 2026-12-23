import styles from './FilterInput.module.css';

interface FilterInputProps {
  readonly value: string;
  readonly onChange: (value: string) => void;
}

/** A controlled text field. It does not know what is filtered, it only reports the text. */
export function FilterInput({ value, onChange }: FilterInputProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>Filter podcasts</span>
      <input
        className={styles.input}
        type="text"
        value={value}
        placeholder="Filter podcasts..."
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </label>
  );
}
