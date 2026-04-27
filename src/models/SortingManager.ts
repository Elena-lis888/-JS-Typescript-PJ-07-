import { IComment, SortType } from '../types';
import { CommentStorage } from './CommentStorage';

export class SortingManager {
  private storage: CommentStorage;

  constructor(storage: CommentStorage) {
    this.storage = storage;
  }

  sortComments(comments: IComment[], sortType: SortType): IComment[] {
    const sorted = [...comments];
    switch (sortType) {
      case 'date-desc':
        return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'date-asc':
        return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case 'rating-desc':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'rating-asc':
        return sorted.sort((a, b) => a.rating - b.rating);
      case 'replies-desc':
        return sorted.sort((a, b) => this.storage.getReplyCount(b.id) - this.storage.getReplyCount(a.id));
      case 'replies-asc':
        return sorted.sort((a, b) => this.storage.getReplyCount(a.id) - this.storage.getReplyCount(b.id));
      default:
        return sorted;
    }
  }

  filterFavorites(comments: IComment[], showOnlyFavorites: boolean): IComment[] {
    return showOnlyFavorites ? comments.filter(c => c.isFavorite) : comments;
  }
}