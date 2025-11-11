import React, { useState, useEffect } from 'react';
import { dbService } from '../services/dbService';
import { Podcast } from '../types';
import { createPcmWavUrl } from '../utils/audio';
import { Play, Pause } from 'lucide-react';
import PodcastCard from '../components/PodcastCard';


const DiscoverPage: React.FC = () => {
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [activeAudio, setActiveAudio] = useState<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  useEffect(() => {
    // In a real app, this would fetch public podcasts from a backend.
    // Here we just display all locally stored podcasts.
    const allPodcasts = dbService.getPodcasts().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    setPodcasts(allPodcasts);
  }, []);
  
  useEffect(() => {
    return () => {
      activeAudio?.pause();
    }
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
    <div className="container mx-auto pb-20">
      <h1 className="text-3xl font-bold mb-6 text-on-surface">Discover All Podcasts</h1>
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
          <p className="text-on-surface-secondary">No podcasts found. Be the first to create one!</p>
        </div>
      )}
    </div>
  );
};

export default DiscoverPage;