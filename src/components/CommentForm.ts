export class CommentForm {
      private container: HTMLElement;
      private textarea: HTMLTextAreaElement;
      private charCountSpan: HTMLSpanElement;
      private submitBtn: HTMLButtonElement;
      private errorDiv: HTMLDivElement;
      private maxLength: number = 1000;
      private parentId: string | null;
      private onSubmitCallback: (text: string, parentId: string | null) => void;
    
      constructor(
        container: HTMLElement,
        onSubmit: (text: string, parentId: string | null) => void,
        parentId: string | null = null
      ) {
        this.container = container;
        this.onSubmitCallback = onSubmit;
        this.parentId = parentId;
        this.render();
        this.bindEvents();
      }
    
      private render(): void {
        this.container.innerHTML = `
          <div class="comment-form-wrapper">
            <div class="avatar-placeholder">
              <img src="https://picsum.photos/id/64/48/48" alt="Аватар">
            </div>
            <div class="form-content">
              <textarea 
                id="commentTextarea_${this.parentId || 'root'}" 
                class="comment-textarea" 
                placeholder="${this.parentId ? 'Написать ответ...' : 'Написать комментарий...'}"
                maxlength="${this.maxLength}"
              ></textarea>
              <div class="form-footer">
                <div class="char-counter">
                  <span id="charCount_${this.parentId || 'root'}">0</span>/<span>${this.maxLength}</span>
                </div>
                <button id="submitBtn_${this.parentId || 'root'}" class="submit-btn" disabled>Отправить</button>
              </div>
              <div id="formError_${this.parentId || 'root'}" class="form-error" style="display: none;">
                ⚠️ Превышен лимит символов (максимум ${this.maxLength})
              </div>
            </div>
          </div>
        `;
    
        this.textarea = this.container.querySelector(`#commentTextarea_${this.parentId || 'root'}`) as HTMLTextAreaElement;
        this.charCountSpan = this.container.querySelector(`#charCount_${this.parentId || 'root'}`) as HTMLSpanElement;
        this.submitBtn = this.container.querySelector(`#submitBtn_${this.parentId || 'root'}`) as HTMLButtonElement;
        this.errorDiv = this.container.querySelector(`#formError_${this.parentId || 'root'}`) as HTMLDivElement;
      }
    
      private bindEvents(): void {
        this.textarea.addEventListener('input', () => this.handleInput());
        this.submitBtn.addEventListener('click', () => this.handleSubmit());
      }
    
      private handleInput(): void {
        const length = this.textarea.value.length;
        this.charCountSpan.textContent = length.toString();
        const isValid = length > 0 && length <= this.maxLength;
        this.submitBtn.disabled = !isValid;
        this.errorDiv.style.display = length > this.maxLength ? 'block' : 'none';
      }
    
      private handleSubmit(): void {
        const text = this.textarea.value.trim();
        if (text.length === 0 || text.length > this.maxLength) return;
        this.onSubmitCallback(text, this.parentId);
        this.textarea.value = '';
        this.handleInput();
      }
    
      public destroy(): void {
        this.textarea.removeEventListener('input', this.handleInput);
        this.submitBtn.removeEventListener('click', this.handleSubmit);
      }
    }