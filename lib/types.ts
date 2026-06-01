export interface MediaItem {
  id: string;
  type: 'image' | 'video';
  src: string;
  thumbnail: string;
  date: string;
  tags: string[];
  title?: string;
  aspectRatio?: number; // width / height
}

export interface PetInfo {
  name: string;
  nameEn: string;
  slogan: string;
  heroImage: string;
  breed: string;
  breedEmoji: string;
  birthday: string;
  weight: string;
  personality: string[];
  stats: StatItem[];
}

export interface StatItem {
  icon: string;
  label: string;
  value: string;
  unit?: string;
}

/** Form data for adding a new memory */
export interface NewMemoryForm {
  file: File | null;
  type: 'image' | 'video';
  title: string;
  date: string;
  tags: string;
}
