import { CommentStorage } from './models/CommentStorage';
import { RatingManager } from './models/RatingManager';
import { FavoritesManager } from './models/FavoritesManager';
import { SortingManager } from './models/SortingManager';
import { CommentForm } from './components/CommentForm';
import { CommentItem } from './components/CommentItem';
import { IComment, SortType } from './types';

class CommentSystem {
  private storage: CommentStorage;
  private ratingManager: RatingManager;
  private favoritesManager: FavoritesManager;
  private sortingManager: SortingManager;
  
  private commentListContainer: HTMLElement;
  private sortSelect: HTMLSelectElement;
  private favoritesFilterBtn: HTMLButtonElement;
  private commentsCountSpan: HTMLElement;
  
  private currentSort: SortType = 'date-desc';
  private showOnlyFavorites: boolean = false;
  private currentComments: IComment[] = [];

  constructor() {
    this.storage = new CommentStorage();
    this.ratingManager = new RatingManager(this.storage);
    this.favoritesManager = new FavoritesManager(this.storage);
    this.sortingManager = new SortingManager(this.storage);
    
    this.commentListContainer = document.getElementById('commentList') as HTMLElement;
    this.sortSelect = document.getElementById('sortSelect') as HTMLSelectElement;
    this.favoritesFilterBtn = document.getElementById('favoritesFilterBtn') as HTMLButtonElement;
    this.commentsCountSpan = document.querySelector('.comments-count') as HTMLElement;
    
    this.init();
  }

  private init(): void {
    this.initForm();
    this.initControls();
    this.render();
  }

  private initForm(): void {
    const formContainer = document.querySelector('.comment-form-wrapper');
    if (formContainer) {
      new CommentForm(formContainer as HTMLElement, (text, parentId) => {
        this.addComment(text, parentId);
      });
    }
  }

  private initControls(): void {
    this.sortSelect.addEventListener('change', () => {
      this.currentSort = this.sortSelect.value as SortType;
      this.render();
    });
    
    this.favoritesFilterBtn.addEventListener('click', () => {
      this.showOnlyFavorites = !this.showOnlyFavorites;
      this.favoritesFilterBtn.classList.toggle('active', this.showOnlyFavorites);
      this.render();
    });
  }

  private addComment(text: string, parentId: string | null): void {
    if (parentId) {
      const parent = this.storage.getCommentById(parentId);
      if (parent && parent.parentId !== null) {
        alert('Нельзя отвечать на ответ (максимум 2 уровня вложенности)');
        return;
      }
    }
    
    const newComment: IComment = {
      id: Date.now().toString(),
      author: 'Пользователь',
      avatarUrl: `https://picsum.photos/id/${Math.floor(Math.random() * 100)}/48/48`,
      text: text,
      createdAt: new Date().toISOString(),
      parentId: parentId,
      rating: 0,
      isFavorite: false,
      userVote: null
    };
    
    this.storage.addComment(newComment);
    this.render();
  }

  private render(): void {
    const comments = this.storage.getComments();
    let filteredComments = this.sortingManager.filterFavorites(comments, this.showOnlyFavorites);
    const sortedComments = this.sortingManager.sortComments(filteredComments, this.currentSort);
    
    this.updateCommentsCount(sortedComments.length);
    this.renderCommentList(sortedComments);
  }

  private renderCommentList(comments: IComment[]): void {
    this.commentListContainer.innerHTML = '';
    
    if (comments.length === 0) {
      this.commentListContainer.innerHTML = '<div class="empty-state">Нет комментариев</div>';
      return;
    }
    
    const commentItemsMap = new Map<string, { item: CommentItem; container: HTMLElement }>();
    
    comments.forEach(comment => {
      if (comment.parentId === null) {
        this.renderCommentWithReplies(comment, comments, commentItemsMap, 0);
      }
    });
  }

  private renderCommentWithReplies(
    comment: IComment, 
    allComments: IComment[], 
    itemsMap: Map<string, any>,
    level: number
  ): void {
    const commentItem = new CommentItem(
      comment,
      level,
      this.ratingManager,
      this.favoritesManager,
      (text, parentId) => this.addComment(text, parentId),
      () => this.render(),
      () => this.render(),
      () => this.render()
    );
    
    this.commentListContainer.appendChild(commentItem.getElement());
    itemsMap.set(comment.id, { item: commentItem, container: commentItem.getRepliesContainer() });
    
    const replies = allComments.filter(c => c.parentId === comment.id);
    replies.forEach(reply => {
      if (level < 1) {
        this.renderCommentWithReplies(reply, allComments, itemsMap, level + 1);
      } else {
        const replyItem = new CommentItem(
          reply,
          level + 1,
          this.ratingManager,
          this.favoritesManager,
          (text, parentId) => this.addComment(text, parentId),
          () => this.render(),
          () => this.render(),
          () => this.render()
        );
        if (commentItem.getRepliesContainer()) {
          commentItem.getRepliesContainer().appendChild(replyItem.getElement());
        }
      }
    });
  }

  private updateCommentsCount(count: number): void {
    this.commentsCountSpan.textContent = count.toString();
  }
}

// Запуск приложения
document.addEventListener('DOMContentLoaded', () => {
  new CommentSystem();
});