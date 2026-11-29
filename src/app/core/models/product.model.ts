export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  categoryId: number;
  image: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface ProductQuery {
  q?: string;
  categoryId?: string | number;
  sort?: string;
  order?: 'asc' | 'desc';
}