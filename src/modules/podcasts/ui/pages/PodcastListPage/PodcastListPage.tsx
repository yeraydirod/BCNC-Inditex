import { Link } from 'react-router';

/** Placeholder until feature 004 renders the top 100 podcasts. */
export function PodcastListPage() {
  return (
    <section>
      <h1>Podcasts</h1>
      {/* Provisional link: lets the flow be walked through until the real list exists. */}
      <Link to="/podcast/934552872">Open a sample podcast</Link>
    </section>
  );
}
