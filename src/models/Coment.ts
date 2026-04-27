interface IComment {
      id: string;
      author: string;
      avatarUrl: string;
      text: string;
      createdAt: string;  // ISO
      parentId: string | null;
      rating: number;
      isFavorite: boolean;
      userVote: 'up' | 'down' | null;  // кто как проголосовал
      replies?: IComment[];
    }