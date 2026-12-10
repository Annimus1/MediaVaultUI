import type { MediaType } from '../types/report';

export const MEDIA_TYPES: { value: MediaType; label: string }[] = [
  { value: 'movie', label: 'Movie' },
  { value: 'serie', label: 'Serie' },
  { value: 'anime', label: 'Anime' },
  { value: 'videogame', label: 'Video Game' },
  { value: 'book', label: 'Book' },
];
