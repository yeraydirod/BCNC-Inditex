import { createContext } from 'react';
import type { PodcastRepository } from '@/modules/podcasts/domain/podcastRepository';

export const PodcastRepositoryContext = createContext<PodcastRepository | null>(null);
