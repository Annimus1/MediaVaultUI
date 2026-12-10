export type MediaType = 'movie' | 'serie' | 'anime' | 'videogame' | 'book';

export interface ReportPeriod {
  period: string;
  count: number;
  averageScore: number | null;
}

export interface TopRatedMedia {
  _id: string;
  name: string;
  score: number;
  mediaType: MediaType;
  poster: string;
  completedDate: string;
}

export interface MediaTypeBreakdownItem {
  mediaType: MediaType;
  count: number;
  averageScore: number | null;
}

export interface MostActive {
  granularity: 'month' | 'day';
  value: string;
  count: number;
}

export interface ReportResponse {
  range: { from: string; to: string };
  mediaType: MediaType | null;
  total: number;
  averageScore: number | null;
  periods: ReportPeriod[];
  mostActive: MostActive | null;
  topRated: TopRatedMedia[];
  byMediaType: MediaTypeBreakdownItem[];
}

export type ReportRange =
  | { mode: 'year'; year: number }
  | { mode: 'range'; from: string; to: string };
