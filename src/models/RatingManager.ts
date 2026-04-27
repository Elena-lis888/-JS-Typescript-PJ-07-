import { CommentStorage } from './CommentStorage';
import { IComment } from '../types';

export class RatingManager {
  private storage: CommentStorage;

  constructor(storage: CommentStorage) {
    this.storage = storage;
  }

  upvote(commentId: string): boolean {
    const comment = this.storage.getCommentById(commentId);
    if (!comment) return false;

    const currentVote = comment.userVote;

    if (currentVote === 'up') {
      this.storage.updateComment(commentId, {
        rating: comment.rating - 1,
        userVote: null
      });
      return true;
    } else if (currentVote === 'down') {
      this.storage.updateComment(commentId, {
        rating: comment.rating + 2,
        userVote: 'up'
      });
      return true;
    } else {
      this.storage.updateComment(commentId, {
        rating: comment.rating + 1,
        userVote: 'up'
      });
      return true;
    }
  }

  downvote(commentId: string): boolean {
    const comment = this.storage.getCommentById(commentId);
    if (!comment) return false;

    const currentVote = comment.userVote;

    if (currentVote === 'down') {
      this.storage.updateComment(commentId, {
        rating: comment.rating + 1,
        userVote: null
      });
      return true;
    } else if (currentVote === 'up') {
      this.storage.updateComment(commentId, {
        rating: comment.rating - 2,
        userVote: 'down'
      });
      return true;
    } else {
      this.storage.updateComment(commentId, {
        rating: comment.rating - 1,
        userVote: 'down'
      });
      return true;
    }
  }

  getUserVote(commentId: string): 'up' | 'down' | null {
    const comment = this.storage.getCommentById(commentId);
    return comment?.userVote || null;
  }
}