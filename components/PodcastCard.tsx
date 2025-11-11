import React, { useState, useEffect } from 'react';
import { Podcast } from '../types';
import { createPcmWavUrl } from '../utils/audio';
import { Play, Pause, Headphones } from 'lucide-react';

interface PodcastCardProps {
  podcast: Podcast;
  isPlaying: boolean;
  onPlayPause: () => void;
}

const PodcastCard: React.FC<PodcastCardProps> = ({ podcast, isPlaying, onPlayPause }) => {
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    if (podcast.audioData) {
      try {
        objectUrl = createPcmWavUrl(podcast.audioData);
        setAudioUrl(objectUrl);
      } catch (error) {
        console.error("Failed to create audio URL for podcast:", podcast.id, error);
        setAudioUrl(null);
      }
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [podcast.audioData]);

  return (
    <div className="bg-surface rounded-xl shadow-lg p-6 flex flex-col justify-between hover:shadow-primary/20 transition-shadow duration-300 h-full">
      <div>
        <div className="flex items-center mb-4">
          <div className="p-3 bg-primary/20 rounded-full mr-4">
            <Headphones className="w-6 h-6 text-primary" />
          </div>
          <h3 className="text-xl font-bold text-on-surface truncate">{podcast.title}</h3>
        </div>
        <p className="text-on-surface-secondary text-sm line-clamp-3 mb-4">{podcast.script}</p>
      </div>
      <div className="flex items-center justify-between mt-4">
        <span className="text-xs text-on-surface-secondary">
          {new Date(podcast.createdAt).toLocaleDateString()}
        </span>
        {audioUrl ? (
           <button
            onClick={onPlayPause}
            className="p-3 rounded-full bg-primary text-white hover:bg-primary-focus transition-colors"
            aria-label={isPlaying ? "Pause podcast" : "Play podcast"}
           >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
        ) : <div className="w-11 h-11"></div>}
      </div>
    </div>
  );
}

export default PodcastCard;