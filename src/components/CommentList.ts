import { IComment } from '../types';
import { CommentStorage } from '../models/CommentStorage';
import { RatingManager } from '../models/RatingManager';
import { FavoritesManager } from '../models/FavoritesManager';
import { CommentItem } from './CommentItem';

export class CommentList {
  private container: HTMLElement;
  private storage: CommentStorage;
  private ratingManager: RatingManager;
  private favoritesManager: FavoritesManager;
  private onReplyCallback: (text: string, parentId: string) => void;
  private onUpdateCallback: () => void;

  constructor(
    container: HTMLElement,
    storage: CommentStorage,
    ratingManager: RatingManager,
    favoritesManager: FavoritesManager,
    onReply: (text: string, parentId: string) => void,
    onUpdate: () => void
  ) {
    this.container = container;
    this.storage = storage;
    this.ratingManager = ratingManager;
    this.favoritesManager = favoritesManager;
    this.onReplyCallback = onReply;
    this.onUpdateCallback = onUpdate;
  }

  render(comments: IComment[]): void {
    this.container.innerHTML = '';
    if (comments.length === 0) {
      this.container.innerHTML = '<div class="empty-state">Нет комментариев</div>';
      return;
    }

    // Строим дерево (только корневые, replies будут добавлены рекурсивно)
    const commentMap = new Map<string, IComment & { replies?: IComment[] }>();
    comments.forEach(c => commentMap.set(c.id, { ...c, replies: [] }));
    
    const roots: IComment[] = [];
    comments.forEach(comment => {
      if (comment.parentId && commentMap.has(comment.parentId)) {
        const parent = commentMap.get(comment.parentId)!;
        parent.replies = parent.replies || [];
        parent.replies.push(commentMap.get(comment.id)!);
      } else if (!comment.parentId) {
        roots.push(commentMap.get(comment.id)!);
      }
    });

    // Ограничиваем вложенность до 2 уровней (ответы на ответы не показываем)
    roots.forEach(root => {
      this.renderCommentTree(root, this.container, 0);
    });
  }

  private renderCommentTree(comment: IComment, parentElement: HTMLElement, level: number): void {
    const commentItem = new CommentItem(
      comment,
      level,
      this.ratingManager,
      this.favoritesManager,
      this.onReplyCallback,
      () => this.onUpdateCallback(),
      () => this.onUpdateCallback(),
      () => this.onUpdateCallback()
    );
    parentElement.appendChild(commentItem.getElement());

    const replies = (comment as any).replies || [];
    if (replies.length > 0 && level < 1) {
      replies.forEach((reply: IComment) => {
        this.renderCommentTree(reply, commentItem.getRepliesContainer(), level + 1);
      });
    } else if (replies.length > 0 && level === 1) {
      // на втором уровне не рендерим дальнейшие ответы, но можно показать предупреждение
      const warning = document.createElement('div');
      warning.className = 'reply-limit-warning';
      warning.textContent = '❌ Ответы на ответы запрещены (максимум 2 уровня)';
      commentItem.getRepliesContainer().appendChild(warning);
    }
  }
} 