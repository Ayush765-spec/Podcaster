export interface User {
  id: string;
  username: string;
}

export interface Podcast {
  id: string;
  userId: string;
  title: string;
  script: string;
  audioData: string; // Base64 encoded audio
  voice: Voice;
  createdAt: string;
}

export enum Page {
  Home = 'Home',
  Discover = 'Discover',
  Generate = 'Generate',
  MyPodcasts = 'MyPodcasts',
  Auth = 'Auth',
  Settings = 'Settings',
}

export enum Voice {
    Kore = 'Kore',
    Puck = 'Puck',
    Zephyr = 'Zephyr',
    Charon = 'Charon',
    Fenrir = 'Fenrir'
}