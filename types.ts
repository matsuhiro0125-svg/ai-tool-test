export interface Post {
  id: string;
  date: string; // ISO Date String YYYY-MM-DD
  content: string;
  status: 'draft' | 'posted';
  createdAt: number;
}

export type ViewState = 'dashboard' | 'library' | 'generator';

export interface GeneratePostsParams {
  topic: string;
  startDate: string;
  count: number;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
