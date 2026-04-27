import { IComment } from '../types';

const STORAGE_KEY = 'comments_system';

const MOCK_COMMENTS: IComment[] = [
  {
    id: '1',
    author: 'Максим Авдеенко',
    avatarUrl: 'https://picsum.photos/id/100/48/48',
    text: 'Называть проект Молочникова, в котором играют прекрасные Живовский и Эйдельштейн, "сериалом с блогерами" - это реально несправедливо. К тому же, у Молочникова уже играла в спектакле Екатерина Варвара, которая тоже не актриса, и получилось отлично. Так что, вполне возможно, и Ивлеева с хорошим режиссером себя еще покажет. Вопрос: какую режиссеру можно назвать?',
    createdAt: '2024-01-15T10:30:00Z',
    parentId: null,
    rating: 42,
    isFavorite: false,
    userVote: null
  },
  {
    id: '2',
    author: 'Алексей_1994b',
    avatarUrl: 'https://picsum.photos/id/101/48/48',
    text: 'Самое обидное когда сценарий по сути есть - в виде книг, где нет сюжетных дыр, а всё логично, стройное повествование и достаточно взять и экранизировать оригинал как это было в фильмах с минимальным количеством оставшихся лиц. Но если вы хотите, то можете попробовать сделать фильм из истории, мало связанные между собой и выдачи очередной среднячковый сериал на один раз в лучшем случае.',
    createdAt: '2024-01-15T11:15:00Z',
    parentId: null,
    rating: 28,
    isFavorite: false,
    userVote: null
  },
  {
    id: '3',
    author: 'Джунбокс3000',
    avatarUrl: 'https://picsum.photos/id/102/48/48',
    text: 'Наверное, самая большая ошибка создателей сериала была в том, что они поставили слишком много надежд на поддержку фантастов и эротических действий. Как оказалось на деле, большинство "фантастов" с самой настоящей яростью и жёсткой стиля уничтожают сервисы, при этом объективности остаются минимальными.',
    createdAt: '2024-01-15T12:00:00Z',
    parentId: '2',
    rating: 15,
    isFavorite: false,
    userVote: null
  }
];

export class CommentStorage {
  private comments: IComment[];

  constructor() {
    this.comments = this.loadFromStorage();
  }

  private loadFromStorage(): IComment[] {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return [...MOCK_COMMENTS];
      }
    }
    return [...MOCK_COMMENTS];
  }

  private saveToStorage(): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.comments));
  }

  getComments(): IComment[] {
    return [...this.comments];
  }

  addComment(comment: IComment): void {
    this.comments.unshift(comment);
    this.saveToStorage();
  }

  updateComment(id: string, updates: Partial<IComment>): void {
    const index = this.comments.findIndex(c => c.id === id);
    if (index !== -1) {
      this.comments[index] = { ...this.comments[index], ...updates };
      this.saveToStorage();
    }
  }

  getCommentById(id: string): IComment | undefined {
    return this.comments.find(c => c.id === id);
  }

  getReplies(parentId: string): IComment[] {
    return this.comments.filter(c => c.parentId === parentId);
  }

  buildCommentTree(): IComment[] {
    const commentMap = new Map<string, IComment & { replies?: IComment[] }>();
    const roots: IComment[] = [];

    this.comments.forEach(comment => {
      commentMap.set(comment.id, { ...comment, replies: [] });
    });

    this.comments.forEach(comment => {
      const commentWithReplies = commentMap.get(comment.id)!;
      if (comment.parentId && commentMap.has(comment.parentId)) {
        const parent = commentMap.get(comment.parentId)!;
        parent.replies = parent.replies || [];
        parent.replies.push(commentWithReplies);
      } else if (!comment.parentId) {
        roots.push(commentWithReplies);
      }
    });

    roots.forEach(root => {
      if (root.replies) {
        root.replies.forEach(reply => {
          if (reply.replies) {
            reply.replies = reply.replies.slice(0, 2);
          }
        });
      }
    });

    return roots;
  }

  getReplyCount(commentId: string): number {
    return this.comments.filter(c => c.parentId === commentId).length;
  }

  resetToMock(): void {
    this.comments = [...MOCK_COMMENTS];
    this.saveToStorage();
  }
}

