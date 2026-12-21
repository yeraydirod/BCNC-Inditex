import { useState } from 'react';
import styles from './Greeting.module.css';

export interface GreetingProps {
  readonly name: string;
}

export function Greeting({ name }: GreetingProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className={styles.greeting}>
      <h1 className={styles.title}>{name}</h1>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={isExpanded}
        onClick={() => {
          setIsExpanded((current) => !current);
        }}
      >
        {isExpanded ? 'Hide details' : 'Show details'}
      </button>
      {isExpanded ? <p className={styles.details}>Project setup is ready.</p> : null}
    </section>
  );
}
