import { ProductService } from './ProductService';
import { ProductRenderer } from './ProductRenderer';
import { Product, ProductFilter, ViewMode, ProductFormData } from './types';

export class ProductManager {
  private productService: ProductService;
  private productRenderer: ProductRenderer;
  private currentFilter: ProductFilter = {};
  private currentViewMode: ViewMode = 'grid';
  private editingProductId: string | null = null;

  // DOM elements
  private addProductBtn!: HTMLButtonElement;
  private searchInput!: HTMLInputElement;
  private categoryFilter!: HTMLSelectElement;
  private statusFilter!: HTMLSelectElement;
  private gridViewBtn!: HTMLButtonElement;
  private listViewBtn!: HTMLButtonElement;
  private productsContainer!: HTMLElement;
  private modal!: HTMLElement;
  private modalTitle!: HTMLElement;
  private productForm!: HTMLFormElement;
  private modalCloseBtn!: HTMLElement;
  private cancelBtn!: HTMLButtonElement;
  private loadingElement!: HTMLElement;

  // Stats elements
  private totalProductsEl!: HTMLElement;
  private activeProductsEl!: HTMLElement;
  private totalValueEl!: HTMLElement;

  constructor() {
    this.productService = new ProductService();
    this.productsContainer = document.getElementById('products-container') as HTMLElement;
    this.productRenderer = new ProductRenderer(this.productsContainer);
  }

  /**
   * Initialize the application
   */
  init(): void {
    this.initializeElements();
    this.bindEvents();
    this.updateStats();
    this.renderProducts();
  }

  /**
   * Initialize DOM elements
   */
  private initializeElements(): void {
    // Buttons and controls
    this.addProductBtn = document.getElementById('add-product-btn') as HTMLButtonElement;
    this.searchInput = document.getElementById('search-input') as HTMLInputElement;
    this.categoryFilter = document.getElementById('category-filter') as HTMLSelectElement;
    this.statusFilter = document.getElementById('status-filter') as HTMLSelectElement;
    this.gridViewBtn = document.getElementById('grid-view') as HTMLButtonElement;
    this.listViewBtn = document.getElementById('list-view') as HTMLButtonElement;

    // Modal elements
    this.modal = document.getElementById('product-modal') as HTMLElement;
    this.modalTitle = document.getElementById('modal-title') as HTMLElement;
    this.productForm = document.getElementById('product-form') as HTMLFormElement;
    this.modalCloseBtn = document.getElementById('modal-close') as HTMLElement;
    this.cancelBtn = document.getElementById('cancel-btn') as HTMLButtonElement;
    this.loadingElement = document.getElementById('loading') as HTMLElement;

    // Stats elements
    this.totalProductsEl = document.getElementById('total-products') as HTMLElement;
    this.activeProductsEl = document.getElementById('active-products') as HTMLElement;
    this.totalValueEl = document.getElementById('total-value') as HTMLElement;
  }

  /**
   * Bind event listeners
   */
  private bindEvents(): void {
    // Add product button
    this.addProductBtn.addEventListener('click', () => this.openAddModal());

    // Filter controls
    this.searchInput.addEventListener('input', this.debounce(() => this.handleSearch(), 300));
    this.categoryFilter.addEventListener('change', () => this.handleCategoryFilter());
    this.statusFilter.addEventListener('change', () => this.handleStatusFilter());

    // View toggle
    this.gridViewBtn.addEventListener('click', () => this.setViewMode('grid'));
    this.listViewBtn.addEventListener('click', () => this.setViewMode('list'));

    // Modal controls
    this.modalCloseBtn.addEventListener('click', () => this.closeModal());
    this.cancelBtn.addEventListener('click', () => this.closeModal());
    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) {
        this.closeModal();
      }
    });

    // Form submission
    this.productForm.addEventListener('submit', (e) => this.handleFormSubmit(e));

    // Product card actions (event delegation)
    this.productsContainer.addEventListener('click', (e) => this.handleProductCardClick(e));

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => this.handleKeydown(e));
  }

  /**
   * Handle search input
   */
  private handleSearch(): void {
    this.currentFilter.search = this.searchInput.value.trim();
    this.renderProducts();
  }

  /**
   * Handle category filter change
   */
  private handleCategoryFilter(): void {
    const value = this.categoryFilter.value;
    this.currentFilter.category = value as any;
    this.renderProducts();
  }

  /**
   * Handle status filter change
   */
  private handleStatusFilter(): void {
    const value = this.statusFilter.value;
    this.currentFilter.status = value as any;
    this.renderProducts();
  }

  /**
   * Set view mode
   */
  private setViewMode(mode: ViewMode): void {
    this.currentViewMode = mode;
    this.productRenderer.setViewMode(mode);

    // Update button states
    this.gridViewBtn.classList.toggle('view-toggle__btn--active', mode === 'grid');
    this.listViewBtn.classList.toggle('view-toggle__btn--active', mode === 'list');

    this.renderProducts();
  }

  /**
   * Handle product card clicks (edit/delete)
   */
  private handleProductCardClick(e: Event): void {
    const target = e.target as HTMLElement;
    const button = target.closest('button');
    
    if (!button) return;

    const productId = button.getAttribute('data-product-id');
    if (!productId) return;

    if (button.classList.contains('edit-product-btn')) {
      this.openEditModal(productId);
    } else if (button.classList.contains('delete-product-btn')) {
      this.deleteProduct(productId);
    }
  }

  /**
   * Handle keyboard shortcuts
   */
  private handleKeydown(e: KeyboardEvent): void {
    // Escape key to close modal
    if (e.key === 'Escape' && this.modal.classList.contains('active')) {
      this.closeModal();
    }

    // Ctrl/Cmd + N to add new product
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      this.openAddModal();
    }
  }

  /**
   * Open add product modal
   */
  private openAddModal(): void {
    this.editingProductId = null;
    this.modalTitle.textContent = 'Add Product';
    this.productForm.reset();
    this.openModal();
  }

  /**
   * Open edit product modal
   */
  private openEditModal(productId: string): void {
    const product = this.productService.getProductById(productId);
    if (!product) return;

    this.editingProductId = productId;
    this.modalTitle.textContent = 'Edit Product';
    this.populateForm(product);
    this.openModal();
  }

  /**
   * Open modal
   */
  private openModal(): void {
    this.modal.classList.add('active');
    this.modal.querySelector('.modal__content')?.classList.add('slide-in');
    
    // Focus first input
    const firstInput = this.productForm.querySelector('input') as HTMLInputElement;
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 100);
    }
  }

  /**
   * Close modal
   */
  private closeModal(): void {
    this.modal.classList.remove('active');
    this.editingProductId = null;
    this.productForm.reset();
  }

  /**
   * Populate form with product data
   */
  private populateForm(product: Product): void {
    const nameInput = document.getElementById('product-name') as HTMLInputElement;
    const descriptionInput = document.getElementById('product-description') as HTMLTextAreaElement;
    const priceInput = document.getElementById('product-price') as HTMLInputElement;
    const quantityInput = document.getElementById('product-quantity') as HTMLInputElement;
    const categorySelect = document.getElementById('product-category') as HTMLSelectElement;
    const statusSelect = document.getElementById('product-status') as HTMLSelectElement;

    nameInput.value = product.name;
    descriptionInput.value = product.description;
    priceInput.value = product.price.toString();
    quantityInput.value = product.quantity.toString();
    categorySelect.value = product.category;
    statusSelect.value = product.status;
  }

  /**
   * Handle form submission
   */
  private handleFormSubmit(e: Event): void {
    e.preventDefault();
    
    const formData = this.getFormData();
    if (!this.validateFormData(formData)) {
      return;
    }

    this.showLoading();

    // Simulate API delay
    setTimeout(() => {
      try {
        if (this.editingProductId) {
          this.updateProduct(this.editingProductId, formData);
        } else {
          this.createProduct(formData);
        }

        this.hideLoading();
        this.closeModal();
        this.updateStats();
        this.renderProducts();
      } catch (error) {
        this.hideLoading();
        console.error('Error saving product:', error);
        alert('Error saving product. Please try again.');
      }
    }, 500);
  }

  /**
   * Get form data
   */
  private getFormData(): ProductFormData {
    const nameInput = document.getElementById('product-name') as HTMLInputElement;
    const descriptionInput = document.getElementById('product-description') as HTMLTextAreaElement;
    const priceInput = document.getElementById('product-price') as HTMLInputElement;
    const quantityInput = document.getElementById('product-quantity') as HTMLInputElement;
    const categorySelect = document.getElementById('product-category') as HTMLSelectElement;
    const statusSelect = document.getElementById('product-status') as HTMLSelectElement;

    return {
      name: nameInput.value.trim(),
      description: descriptionInput.value.trim(),
      price: priceInput.value,
      quantity: quantityInput.value,
      category: categorySelect.value as any,
      status: statusSelect.value as any
    };
  }

  /**
   * Validate form data
   */
  private validateFormData(data: ProductFormData): boolean {
    if (!data.name) {
      alert('Product name is required');
      return false;
    }

    if (!data.category) {
      alert('Category is required');
      return false;
    }

    const price = parseFloat(data.price);
    if (isNaN(price) || price < 0) {
      alert('Please enter a valid price');
      return false;
    }

    const quantity = parseInt(data.quantity);
    if (isNaN(quantity) || quantity < 0) {
      alert('Please enter a valid quantity');
      return false;
    }

    return true;
  }

  /**
   * Create new product
   */
  private createProduct(formData: ProductFormData): void {
    const productData = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity),
      category: formData.category,
      status: formData.status
    };

    this.productService.addProduct(productData);
  }

  /**
   * Update existing product
   */
  private updateProduct(productId: string, formData: ProductFormData): void {
    const productData = {
      name: formData.name,
      description: formData.description,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity),
      category: formData.category,
      status: formData.status
    };

    this.productService.updateProduct(productId, productData);
  }

  /**
   * Delete product
   */
  private deleteProduct(productId: string): void {
    const product = this.productService.getProductById(productId);
    if (!product) return;

    if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
      this.productService.deleteProduct(productId);
      this.productRenderer.removeProductCard(productId);
      this.updateStats();
    }
  }

  /**
   * Render products
   */
  private renderProducts(): void {
    const products = this.productService.getFilteredProducts(this.currentFilter);
    this.productRenderer.renderProducts(products);
  }

  /**
   * Update statistics
   */
  private updateStats(): void {
    const stats = this.productService.getStats();
    
    this.totalProductsEl.textContent = stats.total.toString();
    this.activeProductsEl.textContent = stats.active.toString();
    this.totalValueEl.textContent = `$${stats.totalValue.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  }

  /**
   * Show loading indicator
   */
  private showLoading(): void {
    this.loadingElement.style.display = 'flex';
  }

  /**
   * Hide loading indicator
   */
  private hideLoading(): void {
    this.loadingElement.style.display = 'none';
  }

  /**
   * Debounce utility function
   */
  private debounce<T extends (...args: any[]) => void>(func: T, delay: number): T {
    let timeoutId: NodeJS.Timeout;
    return ((...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    }) as T;
  }
}
