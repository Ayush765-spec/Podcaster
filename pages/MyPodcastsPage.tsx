
import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../services/dbService';
import { Podcast } from '../types';
import { createPcmWavUrl } from '../utils/audio';
import { Play, Pause, Trash2, Library } from 'lucide-react';

const MyPodcastItem: React.FC<{ 
    podcast: Podcast; 
    onDelete: (id: string) => void;
    isPlaying: boolean;
    onPlayPause: () => void;
}> = ({ podcast, onDelete, isPlaying, onPlayPause }) => {
  const audioUrl = useMemo(() => {
    try {
      return createPcmWavUrl(podcast.audioData);
    } catch (error) {
      console.error("Failed to process audio data for podcast:", podcast.id, error);
      return null;
    }
  }, [podcast.audioData]);
  
  useEffect(() => {
    return () => {
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
    }
  }, [audioUrl]);

  return (
    <div className="bg-surface p-4 rounded-lg flex items-center justify-between shadow hover:shadow-primary/20 transition-shadow">
      <div className="flex items-center gap-4 w-full overflow-hidden">
        <button
            onClick={onPlayPause}
            disabled={!audioUrl}
            className="p-3 rounded-full bg-primary text-white hover:bg-primary-focus transition-colors flex-shrink-0 disabled:bg-gray-600 disabled:cursor-not-allowed"
            aria-label={audioUrl ? (isPlaying ? 'Pause podcast' : 'Play podcast') : 'Audio unavailable'}
        >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
        </button>
        <div className="flex-grow overflow-hidden">
            <h3 className="font-bold truncate text-on-surface">{podcast.title}</h3>
            <p className="text-sm text-on-surface-secondary">
                {new Date(podcast.createdAt).toLocaleString()}
            </p>
        </div>
      </div>
      <button 
        onClick={() => onDelete(podcast.id)}
        className="ml-4 p-2 rounded-full hover:bg-red-500/20 text-on-surface-secondary hover:text-red-400 transition-colors flex-shrink-0"
        aria-label="Delete podcast"
      >
        <Trash2 size={20} />
      </button>
    </div>
  );
}

const MyPodcastsPage: React.FC = () => {
  const { user } = useAuth();
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [activeAudio, setActiveAudio] = useState<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const fetchPodcasts = () => {
    if (user) {
      setPodcasts(dbService.getMyPodcasts(user.id));
    }
  };

  useEffect(() => {
    fetchPodcasts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  useEffect(() => {
    return () => {
      activeAudio?.pause();
    }
  }, [activeAudio]);

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this podcast?')) {
      if(playingId === id && activeAudio) {
        activeAudio.pause();
        setPlayingId(null);
      }
      dbService.deletePodcast(id);
      fetchPodcasts();
    }
  };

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
      <h1 className="text-3xl font-bold mb-6 text-on-surface">My Podcasts</h1>
      {podcasts.length > 0 ? (
        <div className="space-y-4">
          {podcasts.map((podcast) => (
            <MyPodcastItem 
                key={podcast.id} 
                podcast={podcast} 
                onDelete={handleDelete}
                isPlaying={playingId === podcast.id}
                onPlayPause={() => handlePlayPause(podcast)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface rounded-lg">
          <Library className="w-16 h-16 mx-auto text-on-surface-secondary mb-4" />
          <h2 className="text-xl font-bold text-on-surface">No podcasts yet</h2>
          <p className="text-on-surface-secondary mt-2">Generate your first podcast to see it here.</p>
        </div>
      )}
    </div>
  );
};

export default MyPodcastsPage;