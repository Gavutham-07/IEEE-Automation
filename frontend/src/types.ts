export interface Event {
  _id?: string;
  name: string;
  date: string;
  time: string;
  venue: string;
  category: 'Seminar' | 'Workshop' | 'Hackathon' | 'Coding Challenge' | 'Membership Drive';
  posterUrl: string;
  extractedText?: string;
  confidence?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
