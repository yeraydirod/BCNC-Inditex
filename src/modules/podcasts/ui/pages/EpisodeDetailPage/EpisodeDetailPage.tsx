import { Link, useParams } from 'react-router';

/** Placeholder until feature 006 renders the episode description and the audio player. */
export function EpisodeDetailPage() {
  const { podcastId, episodeId } = useParams<'podcastId' | 'episodeId'>();

  return (
    <section>
      <h1>Episode detail</h1>
      <p>Podcast ID: {podcastId}</p>
      <p>Episode ID: {episodeId}</p>
      {/* Provisional link (two URL segments up): replaced by the real sidebar links. */}
      <Link to="../.." relative="path">
        Back to the podcast
      </Link>
    </section>
  );
}
