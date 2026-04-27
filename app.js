
const STORAGE_KEY = 'comments_system';

const AVATARS = [
  'https://randomuser.me/api/portraits/men/32.jpg',
  'https://randomuser.me/api/portraits/women/44.jpg',
  'https://randomuser.me/api/portraits/men/45.jpg',
  'https://randomuser.me/api/portraits/women/68.jpg',
  'https://randomuser.me/api/portraits/men/22.jpg'
];

/** @type {IComment[]} */
const MOCK_COMMENTS = [
  {
    id: '1',
    author: 'Максим Авдеенко',
    avatarUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
    text: 'Называть проект Молочникова, в котором играют прекрасные Живовский и Эйдельштейн, "сериалом с блогерами" - это реально несправедливо. К тому же, у Молочникова уже играла в спектакле Екатерина Варвара, которая тоже не актриса, и получилось отлично.',
    createdAt: '2024-01-15T10:30:00Z',
    parentId: null,
    rating: 42,
    isFavorite: false,
    userVote: null
  },
  {
    id: '2',
    author: 'Алексей_1994b',
    avatarUrl: 'https://randomuser.me/api/portraits/men/45.jpg',
    text: 'Самое обидное когда сценарий по сути есть - в виде книг, где нет сюжетных дыр, а всё логично, стройное повествование и достаточно взять и экранизировать оригинал.',
    createdAt: '2024-01-15T11:15:00Z',
    parentId: null,
    rating: 28,
    isFavorite: false,
    userVote: null
  },
  {
    id: '3',
    author: 'Джунбокс3000',
    avatarUrl: 'https://randomuser.me/api/portraits/men/22.jpg',
    text: 'Наверное, самая большая ошибка создателей сериала была в том, что они поставили слишком много надежд на поддержку фантастов и эротических действий.',
    createdAt: '2024-01-15T12:00:00Z',
    parentId: '2',
    rating: 15,
    isFavorite: false,
    userVote: null
  }
];

/** @type {IComment[]} */
let comments = [];

function loadComments() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    comments = JSON.parse(stored);
  } else {
    comments = JSON.parse(JSON.stringify(MOCK_COMMENTS));
  }
}

function saveComments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
}

/**
 * @param {string} text
 * @param {string|null} parentId
 * @returns {boolean}
 */
function addComment(text, parentId = null) {
  if (parentId) {
    const parent = comments.find(c => c.id === parentId);
    if (parent && parent.parentId !== null) {
      alert('❌ Нельзя отвечать на ответ (максимум 2 уровня)');
      return false;
    }
  }
  
  const newComment = {
    id: Date.now().toString(),
    author: 'Пользователь',
    avatarUrl: AVATARS[Math.floor(Math.random() * AVATARS.length)],
    text: text,
    createdAt: new Date().toISOString(),
    parentId: parentId,
    rating: 0,
    isFavorite: false,
    userVote: null
  };
  comments.unshift(newComment);
  saveComments();
  return true;
}

/**
 * @param {string} commentId
 * @param {'up'|'down'} action
 */
function updateRating(commentId, action) {
  const comment = comments.find(c => c.id === commentId);
  if (!comment) return;
  
  if (action === 'up') {
    if (comment.userVote === 'up') {
      comment.rating--;
      comment.userVote = null;
    } else if (comment.userVote === 'down') {
      comment.rating += 2;
      comment.userVote = 'up';
    } else {
      comment.rating++;
      comment.userVote = 'up';
    }
  } else {
    if (comment.userVote === 'down') {
      comment.rating++;
      comment.userVote = null;
    } else if (comment.userVote === 'up') {
      comment.rating -= 2;
      comment.userVote = 'down';
    } else {
      comment.rating--;
      comment.userVote = 'down';
    }
  }
  saveComments();
  render();
}

/**
 * @param {string} commentId
 */
function toggleFavorite(commentId) {
  const comment = comments.find(c => c.id === commentId);
  if (comment) {
    comment.isFavorite = !comment.isFavorite;
    saveComments();
    render();
  }
}

/**
 * @param {string} commentId
 * @returns {number}
 */
function getRepliesCount(commentId) {
  return comments.filter(c => c.parentId === commentId).length;
}

/**
 * @param {string} dateStr
 * @returns {string}
 */
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/** @type {'date-desc'|'date-asc'|'rating-desc'|'rating-asc'|'replies-desc'|'replies-asc'} */
let currentSort = 'date-desc';
let showOnlyFavorites = false;

/**
 * @param {IComment[]} arr
 * @returns {IComment[]}
 */
function sortComments(arr) {
  const sorted = [...arr];
  switch (currentSort) {
    case 'date-desc':
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case 'date-asc':
      return sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    case 'rating-desc':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'rating-asc':
      return sorted.sort((a, b) => a.rating - b.rating);
    case 'replies-desc':
      return sorted.sort((a, b) => getRepliesCount(b.id) - getRepliesCount(a.id));
    case 'replies-asc':
      return sorted.sort((a, b) => getRepliesCount(a.id) - getRepliesCount(b.id));
    default:
      return sorted;
  }
}

function render() {
  let filtered = showOnlyFavorites ? comments.filter(c => c.isFavorite) : comments;
  let roots = filtered.filter(c => !c.parentId);
  let sorted = sortComments(roots);
  
  const countSpan = document.querySelector('.comments-count');
  if (countSpan) countSpan.textContent = comments.length.toString();
  
  const container = document.getElementById('commentList');
  if (!container) return;
  container.innerHTML = '';
  
  if (sorted.length === 0) {
    container.innerHTML = '<div style="text-align:center;padding:40px;color:#94a3b8;">Нет комментариев</div>';
    return;
  }
  
  sorted.forEach(comment => renderTree(comment, container, 0));
}

/**
 * @param {IComment} comment
 * @param {HTMLElement} parentElement
 * @param {number} level
 */
function renderTree(comment, parentElement, level) {
  const div = document.createElement('div');
  div.className = `comment-item ${level > 0 ? 'reply-level-1' : ''}`;
  
  const isFavorite = comment.isFavorite;
  const userVote = comment.userVote;
  
  div.innerHTML = `
    <div class="comment-header">
      <div class="comment-avatar"><img src="${comment.avatarUrl}" onerror="this.src='https://randomuser.me/api/portraits/lego/1.jpg'"></div>
      <span class="comment-author">${escapeHtml(comment.author)}</span>
      <span class="comment-date">${formatDate(comment.createdAt)}</span>
    </div>
    <div class="comment-text">${escapeHtml(comment.text)}</div>
    <div class="comment-actions">
      <div class="rating-controls">
        <button class="rating-btn up-btn ${userVote === 'up' ? 'up-active' : ''}" data-action="up" data-id="${comment.id}">+</button>
        <span class="rating-value">${comment.rating}</span>
        <button class="rating-btn down-btn ${userVote === 'down' ? 'down-active' : ''}" data-action="down" data-id="${comment.id}">−</button>
      </div>
      ${level < 1 ? `<button class="action-btn reply-btn" data-action="reply" data-id="${comment.id}">💬 Ответить</button>` : ''}
      <button class="action-btn fav-btn ${isFavorite ? 'active' : ''}" data-action="fav" data-id="${comment.id}">⭐ Избранное</button>
    </div>
    <div class="replies-container"></div>
  `;
  
  parentElement.appendChild(div);
  
  const replies = comments.filter(c => c.parentId === comment.id);
  const repliesContainer = div.querySelector('.replies-container');
  if (repliesContainer) {
    replies.forEach(reply => {
      renderTree(reply, repliesContainer, level + 1);
    });
  }
  
  attachEventListeners(div);
}

/**
 * @param {HTMLElement} element
 */
function attachEventListeners(element) {
  element.querySelectorAll('[data-action="up"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (id) updateRating(id, 'up');
    });
  });
  
  element.querySelectorAll('[data-action="down"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (id) updateRating(id, 'down');
    });
  });
  
  element.querySelectorAll('[data-action="fav"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (id) toggleFavorite(id);
    });
  });
  
  element.querySelectorAll('[data-action="reply"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (id) showReplyForm(id, btn);
    });
  });
}

/**
 * @param {string} parentId
 * @param {HTMLElement} replyButton
 */
function showReplyForm(parentId, replyButton) {
  const commentDiv = replyButton.closest('.comment-item');
  if (!commentDiv) return;
  
  const existingForm = commentDiv.querySelector('.reply-form');
  if (existingForm) {
    existingForm.remove();
    return;
  }
  
  const formDiv = document.createElement('div');
  formDiv.className = 'reply-form';
  formDiv.innerHTML = `
    <div style="display:flex;gap:10px;background:#f8fafc;padding:12px;border-radius:16px;">
      <img src="https://randomuser.me/api/portraits/women/68.jpg" style="width:32px;height:32px;border-radius:50%">
      <div style="flex:1">
        <textarea class="reply-text" placeholder="Написать ответ..." maxlength="1000" style="width:100%;padding:10px;border:1px solid #e2e8f0;border-radius:12px;font-size:13px;font-family:inherit;"></textarea>
        <div style="display:flex;justify-content:space-between;margin-top:8px;">
          <span style="font-size:11px;color:#94a3b8"><span class="reply-count">0</span>/1000</span>
          <button class="reply-submit" style="padding:5px 18px;background:#3b82f6;color:white;border:none;border-radius:8px;font-size:12px;cursor:pointer">Ответить</button>
        </div>
      </div>
    </div>
  `;
  
  commentDiv.appendChild(formDiv);
  
  const textarea = formDiv.querySelector('.reply-text');
  const countSpan = formDiv.querySelector('.reply-count');
  const submitBtn = formDiv.querySelector('.reply-submit');
  
  if (!textarea || !countSpan || !submitBtn) return;
  
  submitBtn.disabled = true;
  
  textarea.addEventListener('input', () => {
    const length = textarea.value.length;
    countSpan.textContent = length.toString();
    submitBtn.disabled = textarea.value.trim().length === 0 || length > 1000;
  });
  
  submitBtn.addEventListener('click', () => {
    const text = textarea.value.trim();
    if (text && text.length <= 1000) {
      addComment(text, parentId);
      formDiv.remove();
      render();
    }
  });
  
  textarea.focus();
}

/**
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function initForm() {
  const textarea = document.getElementById('commentTextarea');
  const countSpan = document.getElementById('charCount');
  const submitBtn = document.getElementById('submitCommentBtn');
  const errorDiv = document.getElementById('formError');
  
  if (!textarea || !countSpan || !submitBtn || !errorDiv) return;
  
  textarea.addEventListener('input', () => {
    const length = textarea.value.length;
    countSpan.textContent = length.toString();
    const isValid = length > 0 && length <= 1000;
    submitBtn.disabled = !isValid;
    errorDiv.style.display = length > 1000 ? 'block' : 'none';
  });
  
  submitBtn.addEventListener('click', () => {
    const text = textarea.value.trim();
    if (text && text.length <= 1000) {
      addComment(text);
      textarea.value = '';
      countSpan.textContent = '0';
      submitBtn.disabled = true;
    }
  });
}

function initControls() {
  const sortSelect = document.getElementById('sortSelect');
  const favBtn = document.getElementById('favoritesFilterBtn');
  
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      const target = e.target;
      if (target instanceof HTMLSelectElement) {
        currentSort = target.value;
        render();
      }
    });
  }
  
  if (favBtn) {
    favBtn.addEventListener('click', () => {
      showOnlyFavorites = !showOnlyFavorites;
      favBtn.classList.toggle('active', showOnlyFavorites);
      render();
    });
  }
}


loadComments();
initForm();
initControls();
render();