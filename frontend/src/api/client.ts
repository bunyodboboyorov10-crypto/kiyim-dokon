import { apiClient } from './apiClient';
import {
  IProduct,
  ICategory,
  IBranch,
  IInventoryItem,
  IOrder,
  IUser,
} from '../types';
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_BRANCHES } from '../utils/mockDataFallback';

export const api = apiClient;

// API Methods
export const productService = {
  getProducts: async (params?: any): Promise<{ products: IProduct[]; total: number }> => {
    try {
      const res = await api.get('/products', { params });
      return {
        products: res.data.data,
        total: res.data.meta?.total || res.data.data.length,
      };
    } catch {
      // Fallback
      let filtered = [...MOCK_PRODUCTS];
      if (params?.category) {
        filtered = filtered.filter(
          (p) =>
            p.categoryId === params.category ||
            p.categoryId === `cat-${params.category}` ||
            (typeof p.categoryId === 'object' && (p.categoryId as any)?.slug === params.category)
        );
      }
      if (params?.gender) {
        filtered = filtered.filter((p) => p.gender === params.gender);
      }
      if (params?.brand) {
        filtered = filtered.filter((p) => p.brand.toLowerCase() === params.brand.toLowerCase());
      }
      if (params?.season && params.season !== 'all') {
        filtered = filtered.filter((p) => p.season === params.season || p.season === 'all');
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
        );
      }
      if (params?.sort === '-soldCount') {
        filtered.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
      } else if (params?.sort === '-createdAt') {
        filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
      }
      return { products: filtered, total: filtered.length };
    }
  },

  getProductBySlug: async (
    slugOrId: string
  ): Promise<{ product: IProduct; inventory: IInventoryItem[] }> => {
    try {
      const res = await api.get(`/products/${slugOrId}`);
      return res.data.data;
    } catch {
      const product =
        MOCK_PRODUCTS.find((p) => p.slug === slugOrId || p._id === slugOrId) || MOCK_PRODUCTS[0];

      // Simulated branch inventory
      const inventory: IInventoryItem[] = [];
      MOCK_BRANCHES.forEach((branch) => {
        product.variants.forEach((v) => {
          inventory.push({
            _id: `inv-${branch._id}-${v.variantSku}`,
            productId: product._id,
            branchId: branch,
            color: v.color,
            size: v.size,
            stock: 15,
            reservedStock: 2,
            lowStockThreshold: 5,
            availableStock: 13,
          });
        });
      });

      return { product, inventory };
    }
  },

  addReview: async (productId: string, rating: number, comment: string) => {
    const res = await api.post(`/products/${productId}/reviews`, { rating, comment });
    return res.data.data;
  },

  getReviews: async (productId: string) => {
    try {
      const res = await api.get(`/products/${productId}/reviews`);
      return res.data.data;
    } catch {
      return [];
    }
  },
};

export const categoryService = {
  getCategories: async (): Promise<ICategory[]> => {
    try {
      const res = await api.get('/categories');
      return res.data.data;
    } catch {
      return MOCK_CATEGORIES;
    }
  },
};

export const branchService = {
  getBranches: async (): Promise<IBranch[]> => {
    try {
      const res = await api.get('/branches');
      return res.data.data;
    } catch {
      return MOCK_BRANCHES;
    }
  },
};

export const orderService = {
  createOrder: async (orderData: any): Promise<IOrder> => {
    const res = await api.post('/orders', orderData);
    return res.data.data;
  },

  getMyOrders: async (): Promise<IOrder[]> => {
    const res = await api.get('/orders/my');
    return res.data.data;
  },

  getOrderById: async (id: string): Promise<IOrder> => {
    const res = await api.get(`/orders/${id}`);
    return res.data.data;
  },

  cancelOrder: async (id: string, reason?: string): Promise<IOrder> => {
    const res = await api.post(`/orders/${id}/cancel`, { reason });
    return res.data.data;
  },
};

export const customerService = {
  toggleFavorite: async (productId: string) => {
    const res = await api.post('/customers/favorites/toggle', { productId });
    return res.data.data;
  },

  getFavorites: async (): Promise<IProduct[]> => {
    try {
      const res = await api.get('/customers/favorites');
      return res.data.data;
    } catch {
      return [];
    }
  },
};
