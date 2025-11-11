import React, { useState, useEffect } from 'react';
import { Page, Podcast } from '../types';
import { dbService } from '../services/dbService';
import { createPcmWavUrl } from '../utils/audio';
import PodcastCard from '../components/PodcastCard';
import Button from '../components/Button';
import { Clapperboard } from 'lucide-react';

interface HomePageProps {
  setCurrentPage: (page: Page) => void;
}

const HomePage: React.FC<HomePageProps> = ({ setCurrentPage }) => {
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [activeAudio, setActiveAudio] = useState<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    const allPodcasts = dbService.getPodcasts().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setPodcasts(allPodcasts.slice(0, 8)); // Show latest 8 on home
  }, []);

  useEffect(() => {
    return () => {
      activeAudio?.pause();
    };
  }, [activeAudio]);

  const handlePlayPause = (podcast: Podcast) => {
    if (playingId === podcast.id && activeAudio) {
      activeAudio.pause();
      setPlayingId(null);
    } else {
      activeAudio?.pause();
      try {
        const url = createPcmWavUrl(podcast.audioData);
        const audio = new Audio(url);
        audio.onended = () => setPlayingId(null);
        audio.play();
        setActiveAudio(audio);
        setPlayingId(podcast.id);
      } catch (error) {
        console.error("Failed to play podcast due to invalid data.", error);
        setPlayingId(null);
      }
    }
  };

  return (
    <div className="container mx-auto pb-20 relative">
      <div className="absolute top-0 left-0 right-0 h-96 bg-grid-gray-700/[0.2] [mask-image:linear-gradient(to_bottom,white_10%,transparent_90%)] -z-10"></div>
      
      <div className="text-center pt-8 sm:pt-16 pb-8">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-on-surface mb-4">
          Welcome to <span className="text-primary">Podcaster AI</span>
        </h1>
        <p className="max-w-3xl mx-auto text-lg md:text-xl text-on-surface-secondary">
          Your voice, your story, simplified. Discover featured podcasts below or generate your own.
        </p>
      </div>

      <div className="px-4">
        <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-on-surface">Featured Podcasts</h2>
        {podcasts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {podcasts.map((podcast) => (
              <PodcastCard
                key={podcast.id}
                podcast={podcast}
                isPlaying={playingId === podcast.id}
                onPlayPause={() => handlePlayPause(podcast)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-surface rounded-lg">
            <p className="text-on-surface-secondary mb-4">No podcasts to feature yet. Be the first to create one!</p>
            <Button onClick={() => setCurrentPage(Page.Generate)}>
              <Clapperboard className="w-5 h-5 mr-2" />
              Generate a Podcast
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;