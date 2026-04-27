export interface IComment {
      id: string;
      author: string;
      avatarUrl: string;
      text: string;
      createdAt: string;
      parentId: string | null;
      rating: number;
      isFavorite: boolean;
      userVote: 'up' | 'down' | null;
      replies?: IComment[];
    }
    
    export type SortType = 'date-desc' | 'date-asc' | 'rating-desc' | 'rating-asc' | 'replies-desc' | 'replies-asc';