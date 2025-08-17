import { Product, ViewMode } from './types';

export class ProductRenderer {
  private container: HTMLElement;
  private viewMode: ViewMode = 'grid';

  constructor(container: HTMLElement) {
    this.container = container;
  }

  /**
   * Set view mode
   */
  setViewMode(mode: ViewMode): void {
    this.viewMode = mode;
    this.updateContainerClass();
  }

  /**
   * Update container class based on view mode
   */
  private updateContainerClass(): void {
    this.container.className = this.viewMode === 'list' 
      ? 'products__grid products__grid--list' 
      : 'products__grid';
  }

  /**
   * Render products
   */
  renderProducts(products: Product[]): void {
    this.updateContainerClass();

    if (products.length === 0) {
      this.renderEmptyState();
      return;
    }

    const productsHTML = products
      .map(product => this.renderProductCard(product))
      .join('');

    this.container.innerHTML = productsHTML;

    // Add fade-in animation
    const cards = this.container.querySelectorAll('.product-card');
    cards.forEach((card, index) => {
      setTimeout(() => {
        card.classList.add('fade-in');
      }, index * 50);
    });
  }

  /**
   * Render empty state
   */
  private renderEmptyState(): void {
    this.container.innerHTML = `
      <div class="products__empty">
        <div class="products__empty-icon">📦</div>
        <div class="products__empty-text">No products found</div>
        <p>Try adjusting your filters or add a new product to get started.</p>
      </div>
    `;
  }

  /**
   * Render individual product card
   */
  private renderProductCard(product: Product): string {
    const isListView = this.viewMode === 'list';
    const cardClass = isListView ? 'product-card product-card--list' : 'product-card';
    
    return `
      <div class="${cardClass}" data-product-id="${product.id}">
        <div class="product-card__status product-card__status--${product.status}">
          ${product.status}
        </div>
        
        ${!isListView ? this.renderProductImage(product) : ''}
        
        <div class="product-card__content">
          <h3 class="product-card__name">${this.escapeHtml(product.name)}</h3>
          <p class="product-card__description">${this.escapeHtml(product.description)}</p>
          
          <div class="product-card__meta">
            <div class="product-card__meta-item">
              <strong>Qty:</strong> ${product.quantity}
            </div>
            <div class="product-card__meta-item">
              <strong>Category:</strong> ${this.capitalizeFirst(product.category)}
            </div>
          </div>
          
          <div class="product-card__price">
            $${product.price.toFixed(2)}
          </div>
          
          <div class="product-card__category">
            ${this.capitalizeFirst(product.category)}
          </div>
        </div>
        
        <div class="product-card__actions">
          <button class="btn btn--secondary btn--sm edit-product-btn" data-product-id="${product.id}">
            <span class="btn__icon">✏️</span>
            Edit
          </button>
          <button class="btn btn--danger btn--sm delete-product-btn" data-product-id="${product.id}">
            <span class="btn__icon">🗑️</span>
            Delete
          </button>
        </div>
      </div>
    `;
  }

  /**
   * Render product image placeholder
   */
  private renderProductImage(product: Product): string {
    const categoryEmojis: Record<string, string> = {
      electronics: '💻',
      clothing: '👕',
      books: '📚',
      home: '🏠',
      sports: '⚽'
    };

    const emoji = categoryEmojis[product.category] || '📦';

    return `
      <div class="product-card__image">
        ${emoji}
      </div>
    `;
  }

  /**
   * Escape HTML to prevent XSS
   */
  private escapeHtml(text: string): string {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Capitalize first letter
   */
  private capitalizeFirst(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /**
   * Update single product card
   */
  updateProductCard(product: Product): void {
    const card = this.container.querySelector(`[data-product-id="${product.id}"]`);
    if (card) {
      const newCard = document.createElement('div');
      newCard.innerHTML = this.renderProductCard(product);
      card.replaceWith(newCard.firstElementChild!);
    }
  }

  /**
   * Remove product card
   */
  removeProductCard(productId: string): void {
    const card = this.container.querySelector(`[data-product-id="${productId}"]`);
    if (card) {
      card.classList.add('fade-out');
      setTimeout(() => {
        card.remove();
      }, 300);
    }
  }
}
