import { SortType } from '../types';

export class Controls {
  private sortSelect: HTMLSelectElement;
  private favoritesBtn: HTMLButtonElement;
  private onSortChangeCallback: (sortType: SortType) => void;
  private onFilterFavoritesCallback: () => void;

  constructor(
    sortSelectElement: HTMLSelectElement,
    favoritesButtonElement: HTMLButtonElement,
    onSortChange: (sortType: SortType) => void,
    onFilterFavorites: () => void
  ) {
    this.sortSelect = sortSelectElement;
    this.favoritesBtn = favoritesButtonElement;
    this.onSortChangeCallback = onSortChange;
    this.onFilterFavoritesCallback = onFilterFavorites;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.sortSelect.addEventListener('change', () => {
      this.onSortChangeCallback(this.sortSelect.value as SortType);
    });
    this.favoritesBtn.addEventListener('click', () => {
      this.favoritesBtn.classList.toggle('active');
      this.onFilterFavoritesCallback();
    });
  }

  public setSortType(type: SortType): void {
    this.sortSelect.value = type;
  }

  public resetFilter(): void {
    this.favoritesBtn.classList.remove('active');
  }

  public isFilterActive(): boolean {
    return this.favoritesBtn.classList.contains('active');
  }

  public destroy(): void {
    this.sortSelect.removeEventListener('change', this.onSortChangeCallback as any);
    this.favoritesBtn.removeEventListener('click', this.onFilterFavoritesCallback as any);
  }
} 