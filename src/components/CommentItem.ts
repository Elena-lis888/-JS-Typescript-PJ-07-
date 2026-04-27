import { IComment } from '../types';
import { RatingManager } from '../models/RatingManager';
import { FavoritesManager } from '../models/FavoritesManager';
import { CommentForm } from './CommentForm';

export class CommentItem {
  private element: HTMLElement;
  private repliesContainer: HTMLElement;
  private replyFormVisible: boolean = false;
  private replyFormContainer: HTMLElement | null = null;

  constructor(
    comment: IComment,
    level: number,
    private ratingManager: RatingManager,
    private favoritesManager: FavoritesManager,
    private onReply: (text: string, parentId: string) => void,
    private onRatingChange: () => void,
    private onFavoriteChange: () => void,
    private onUpdate: () => void
  ) {
    this.element = this.createCommentElement(comment, level);
    this.repliesContainer = this.element.querySelector('.replies-container') as HTMLElement;
  }

  private formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private createCommentElement(comment: IComment, level: number): HTMLElement {
    const div = document.createElement('div');
    div.className = `comment-item ${level > 0 ? `reply-level-${level}` : ''}`;
    div.dataset.id = comment.id;
    
    const userVote = this.ratingManager.getUserVote(comment.id);
    const isFavorite = this.favoritesManager.isFavorite(comment.id);
    
    div.innerHTML = `
      <div class="comment-header">
        <div class="comment-avatar">
          <img src="${comment.avatarUrl}" alt="${comment.author}">
        </div>
        <span class="comment-author">${this.escapeHtml(comment.author)}</span>
        <span class="comment-date">${this.formatDate(comment.createdAt)}</span>
      </div>
      <div class="comment-text">${this.escapeHtml(comment.text)}</div>
      <div class="comment-actions">
        <div class="rating-controls">
          <button class="rating-btn upvote-btn ${userVote === 'up' ? 'active-up' : ''}" data-action="upvote">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </button>
          <span class="rating-value">${comment.rating}</span>
          <button class="rating-btn downvote-btn ${userVote === 'down' ? 'active-down' : ''}" data-action="downvote">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14M12 5v14"/>
            </svg>
          </button>
        </div>
        ${level < 2 ? `<button class="action-btn reply-btn" data-action="reply">💬 Ответить</button>` : ''}
        <button class="action-btn favorite-btn ${isFavorite ? 'active' : ''}" data-action="favorite">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${isFavorite ? '#ffc107' : 'none'}" stroke="currentColor" stroke-width="2">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
          </svg>
          Избранное
        </button>
      </div>
      ${level < 2 ? '<div class="replies-container"></div>' : ''}
    `;
    
    this.attachEventListeners(div, comment.id, level);
    return div;
  }

  private attachEventListeners(element: HTMLElement, commentId: string, level: number): void {
    element.querySelector('[data-action="upvote"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.ratingManager.upvote(commentId);
      this.onRatingChange();
      this.onUpdate();
    });
    
    element.querySelector('[data-action="downvote"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.ratingManager.downvote(commentId);
      this.onRatingChange();
      this.onUpdate();
    });
    
    element.querySelector('[data-action="favorite"]')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.favoritesManager.toggleFavorite(commentId);
      this.onFavoriteChange();
    });
    
    const replyBtn = element.querySelector('[data-action="reply"]');
    if (replyBtn && level < 2) {
      replyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showReplyForm(commentId);
      });
    }
  }

  private showReplyForm(parentId: string): void {
    if (this.replyFormVisible) {
      this.hideReplyForm();
      return;
    }
    
    this.replyFormVisible = true;
    this.replyFormContainer = document.createElement('div');
    this.replyFormContainer.className = 'reply-form';
    
    const formWrapper = document.createElement('div');
    new CommentForm(formWrapper, (text, _) => {
      this.onReply(text, parentId);
      this.hideReplyForm();
    }, parentId);
    
    this.replyFormContainer.appendChild(formWrapper);
    this.element.appendChild(this.replyFormContainer);
  }

  private hideReplyForm(): void {
    if (this.replyFormContainer) {
      this.replyFormContainer.remove();
      this.replyFormContainer = null;
    }
    this.replyFormVisible = false;
  }

  private escapeHtml(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  getElement(): HTMLElement {
    return this.element;
  }

  getRepliesContainer(): HTMLElement {
    return this.repliesContainer;
  }
}