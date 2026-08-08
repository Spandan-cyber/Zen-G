export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  memberTier: 'Zen Explorer' | 'Sanctuary Pro';
  joinedDate: string;
}

export type ViewMode = 'center' | 'sanctuary' | 'zen' | 'sonic';

export interface UserPreferences {
  ageRange?: string;
  goals: string[];
  currentMood: string;
  hasOnboarded: boolean;
}

export interface ThoughtEntry {
  id: string;
  content: string;
  tags: string[];
  timestamp: string;
  resonates: number;
  userResonated?: boolean;
  aiEcho?: string;
}

export interface SoundTrack {
  id: string;
  title: string;
  artist: string;
  category: 'Nature Sounds' | 'Lo-fi Study' | 'Ambient Zen' | 'White Noise';
  duration: string;
  coverUrl: string;
  synthType: 'rain' | 'waves' | 'wind' | 'piano' | 'whitenoise';
}

export interface VoiceMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}
