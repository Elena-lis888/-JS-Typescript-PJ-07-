import { CommentStorage } from './CommentStorage';

export class FavoritesManager {
  private storage: CommentStorage;

  constructor(storage: CommentStorage) {
    this.storage = storage;
  }

  toggleFavorite(commentId: string): void {
    const comment = this.storage.getCommentById(commentId);
    if (comment) {
      this.storage.updateComment(commentId, {
        isFavorite: !comment.isFavorite
      });
    }
  }

  isFavorite(commentId: string): boolean {
    const comment = this.storage.getCommentById(commentId);
    return comment?.isFavorite || false;
  }

  getFavoriteIds(): string[] {
    return this.storage.getComments()
      .filter(c => c.isFavorite)
      .map(c => c.id);
  }
}