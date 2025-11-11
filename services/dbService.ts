
import { Podcast } from '../types';

const PODCASTS_KEY = 'podcasterPodcasts';

export const dbService = {
  getPodcasts: (): Podcast[] => {
    try {
      const storedPodcasts = localStorage.getItem(PODCASTS_KEY);
      return storedPodcasts ? JSON.parse(storedPodcasts) : [];
    } catch (error) {
      console.error("Failed to get podcasts from localStorage", error);
      return [];
    }
  },

  getMyPodcasts: (userId: string): Podcast[] => {
    const allPodcasts = dbService.getPodcasts();
    return allPodcasts.filter(p => p.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  savePodcast: (podcast: Omit<Podcast, 'id' | 'createdAt'>): Podcast => {
    const allPodcasts = dbService.getPodcasts();
    const newPodcast: Podcast = {
      ...podcast,
      id: `podcast_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updatedPodcasts = [...allPodcasts, newPodcast];
    localStorage.setItem(PODCASTS_KEY, JSON.stringify(updatedPodcasts));
    return newPodcast;
  },
  
  deletePodcast: (podcastId: string): void => {
    let allPodcasts = dbService.getPodcasts();
    const updatedPodcasts = allPodcasts.filter(p => p.id !== podcastId);
    localStorage.setItem(PODCASTS_KEY, JSON.stringify(updatedPodcasts));
  },
};
