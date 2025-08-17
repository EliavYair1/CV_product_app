import { Product, ProductCategory, ProductStatus, ProductFilter } from './types';

export class ProductService {
  private static readonly STORAGE_KEY = 'product_manager_products';
  private products: Product[] = [];

  constructor() {
    this.loadProducts();
  }

  /**
   * Load products from localStorage
   */
  private loadProducts(): void {
    try {
      const stored = localStorage.getItem(ProductService.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        this.products = parsed.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt)
        }));
      } else {
        // Initialize with sample data if no products exist
        this.initializeSampleData();
      }
    } catch (error) {
      console.error('Error loading products:', error);
      this.initializeSampleData();
    }
  }

  /**
   * Save products to localStorage
   */
  private saveProducts(): void {
    try {
      localStorage.setItem(ProductService.STORAGE_KEY, JSON.stringify(this.products));
    } catch (error) {
      console.error('Error saving products:', error);
    }
  }

  /**
   * Initialize with sample data
   */
  private initializeSampleData(): void {
    const sampleProducts: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        name: 'MacBook Pro 16"',
        description: 'Apple MacBook Pro with M2 Pro chip, 16GB RAM, 512GB SSD',
        price: 2499.99,
        quantity: 5,
        category: 'electronics',
        status: 'active'
      },
      {
        name: 'Wireless Headphones',
        description: 'Premium noise-cancelling wireless headphones with 30-hour battery',
        price: 299.99,
        quantity: 12,
        category: 'electronics',
        status: 'active'
      },
      {
        name: 'Cotton T-Shirt',
        description: 'Comfortable 100% organic cotton t-shirt, available in multiple colors',
        price: 29.99,
        quantity: 50,
        category: 'clothing',
        status: 'active'
      },
      {
        name: 'JavaScript Guide',
        description: 'Complete guide to modern JavaScript development and best practices',
        price: 49.99,
        quantity: 8,
        category: 'books',
        status: 'active'
      },
      {
        name: 'Smart Garden Kit',
        description: 'Automated indoor garden system with app control and LED grow lights',
        price: 199.99,
        quantity: 3,
        category: 'home',
        status: 'draft'
      },
      {
        name: 'Yoga Mat',
        description: 'Non-slip eco-friendly yoga mat with carrying strap',
        price: 39.99,
        quantity: 0,
        category: 'sports',
        status: 'inactive'
      }
    ];

    sampleProducts.forEach(product => {
      this.addProduct(product);
    });
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Get all products
   */
  getAllProducts(): Product[] {
    return [...this.products];
  }

  /**
   * Get filtered products
   */
  getFilteredProducts(filter: ProductFilter): Product[] {
    return this.products.filter(product => {
      // Search filter
      if (filter.search) {
        const searchTerm = filter.search.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(searchTerm);
        const matchesDescription = product.description.toLowerCase().includes(searchTerm);
        const matchesCategory = product.category.toLowerCase().includes(searchTerm);
        
        if (!matchesName && !matchesDescription && !matchesCategory) {
          return false;
        }
      }

      // Category filter
      if (filter.category && product.category !== filter.category) {
        return false;
      }

      // Status filter
      if (filter.status && product.status !== filter.status) {
        return false;
      }

      return true;
    });
  }

  /**
   * Get product by ID
   */
  getProductById(id: string): Product | undefined {
    return this.products.find(product => product.id === id);
  }

  /**
   * Add new product
   */
  addProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product {
    const now = new Date();
    const product: Product = {
      ...productData,
      id: this.generateId(),
      createdAt: now,
      updatedAt: now
    };

    this.products.push(product);
    this.saveProducts();
    return product;
  }

  /**
   * Update existing product
   */
  updateProduct(id: string, productData: Partial<Omit<Product, 'id' | 'createdAt' | 'updatedAt'>>): Product | null {
    const index = this.products.findIndex(product => product.id === id);
    if (index === -1) {
      return null;
    }

    this.products[index] = {
      ...this.products[index],
      ...productData,
      updatedAt: new Date()
    };

    this.saveProducts();
    return this.products[index];
  }

  /**
   * Delete product
   */
  deleteProduct(id: string): boolean {
    const index = this.products.findIndex(product => product.id === id);
    if (index === -1) {
      return false;
    }

    this.products.splice(index, 1);
    this.saveProducts();
    return true;
  }

  /**
   * Get product statistics
   */
  getStats(): { total: number; active: number; totalValue: number } {
    const active = this.products.filter(p => p.status === 'active').length;
    const totalValue = this.products
      .filter(p => p.status === 'active')
      .reduce((sum, p) => sum + (p.price * p.quantity), 0);

    return {
      total: this.products.length,
      active,
      totalValue
    };
  }

  /**
   * Clear all products (for testing/demo purposes)
   */
  clearAllProducts(): void {
    this.products = [];
    this.saveProducts();
  }
}
