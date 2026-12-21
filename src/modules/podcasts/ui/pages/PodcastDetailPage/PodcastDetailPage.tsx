import { Link, useParams } from 'react-router';

/** Placeholder until feature 005 renders the sidebar and the episode table. */
export function PodcastDetailPage() {
  const { podcastId } = useParams<'podcastId'>();

  return (
    <section>
      <h1>Podcast detail</h1>
      <p>Podcast ID: {podcastId}</p>
      {/* Provisional link: replaced by the real episode table rows. */}
      <Link to={`/podcast/${podcastId ?? ''}/episode/1`}>Open a sample episode</Link>
    </section>
  );
}
