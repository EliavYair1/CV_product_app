export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  quantity: number;
  category: ProductCategory;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

export type ProductCategory = 'electronics' | 'clothing' | 'books' | 'home' | 'sports';

export type ProductStatus = 'active' | 'inactive' | 'draft';

export interface ProductFilter {
  search?: string;
  category?: ProductCategory | '';
  status?: ProductStatus | '';
}

export interface ProductStats {
  total: number;
  active: number;
  totalValue: number;
}

export type ViewMode = 'grid' | 'list';

export interface ProductFormData {
  name: string;
  description: string;
  price: string;
  quantity: string;
  category: ProductCategory;
  status: ProductStatus;
}
