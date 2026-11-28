import { api } from './client';
import { IProduct, ICategory, IBranch, IInventoryItem, IOrder, IUser } from '../types';

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  todayOrders: number;
  todayRevenue: number;
  monthlyRevenue: number;
  pendingOrders: number;
  confirmedOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  lowStockCount: number;
  totalProducts: number;
  totalCustomers: number;
}

export interface InventoryLogItem {
  _id: string;
  productId: IProduct;
  branchId: IBranch;
  color: string;
  size: string;
  previousStock: number;
  change: number;
  newStock: number;
  reason: string;
  note?: string;
  createdBy?: {
    firstName: string;
    lastName: string;
    role: string;
  };
  createdAt: string;
}

export const adminApi = {
  // Reports & Overview
  getDashboardOverview: async (branchId?: string): Promise<DashboardStats> => {
    try {
      const res = await api.get('/reports/overview', { params: { branchId } });
      return res.data.data;
    } catch {
      return {
        totalOrders: 0,
        totalRevenue: 0,
        todayOrders: 0,
        todayRevenue: 0,
        monthlyRevenue: 0,
        pendingOrders: 0,
        confirmedOrders: 0,
        deliveredOrders: 0,
        cancelledOrders: 0,
        lowStockCount: 0,
        totalProducts: 0,
        totalCustomers: 0,
      };
    }
  },

  getSalesTrend: async (timeframe = 'weekly', branchId?: string) => {
    try {
      const res = await api.get('/reports/sales-trend', { params: { timeframe, branchId } });
      return res.data.data as { name: string; date: string; revenue: number; orders: number }[];
    } catch {
      return [];
    }
  },

  getCategoryDistribution: async () => {
    try {
      const res = await api.get('/reports/category-distribution');
      return res.data.data as { name: string; value: number; color: string; revenue?: number }[];
    } catch {
      return [];
    }
  },

  getSalesByBranch: async () => {
    try {
      const res = await api.get('/reports/sales-by-branch');
      return res.data.data;
    } catch {
      return [];
    }
  },

  getTopProducts: async (limit = 5) => {
    try {
      const res = await api.get('/reports/top-products', { params: { limit } });
      return res.data.data;
    } catch {
      return [];
    }
  },

  // Products CRUD
  getAllProducts: async (params?: any) => {
    const res = await api.get('/products', {
      params: { ...params, includeInactive: 'true', limit: 50 },
    });
    return {
      products: res.data.data as IProduct[],
      total: res.data.meta?.total || res.data.data.length,
    };
  },

  createProduct: async (data: any) => {
    const res = await api.post('/products', data);
    return res.data.data;
  },

  updateProduct: async (id: string, data: any) => {
    const res = await api.put(`/products/${id}`, data);
    return res.data.data;
  },

  deleteProduct: async (id: string) => {
    const res = await api.delete(`/products/${id}`);
    return res.data.data;
  },

  // Inventory & Adjustments
  getInventory: async (params?: any) => {
    try {
      const res = await api.get('/inventory', { params: { ...params, limit: 100 } });
      return res.data.data as IInventoryItem[];
    } catch {
      return [];
    }
  },

  adjustStock: async (payload: {
    productId: string;
    branchId: string;
    color: string;
    size: string;
    quantity: number;
    action: 'stock_in' | 'stock_out' | 'manual_adjustment';
    note?: string;
  }) => {
    const res = await api.post('/inventory/adjust', payload);
    return res.data.data;
  },

  transferStock: async (payload: {
    productId: string;
    fromBranchId: string;
    toBranchId: string;
    color: string;
    size: string;
    quantity: number;
    note?: string;
  }) => {
    const res = await api.post('/inventory/transfer', payload);
    return res.data.data;
  },

  getLowStockAlerts: async (branchId?: string) => {
    try {
      const res = await api.get('/inventory/low-stock', { params: { branchId } });
      return res.data.data as IInventoryItem[];
    } catch {
      return [];
    }
  },

  getInventoryLogs: async (params?: any) => {
    try {
      const res = await api.get('/inventory/logs', { params: { ...params, limit: 50 } });
      return res.data.data as InventoryLogItem[];
    } catch {
      return [];
    }
  },

  // Orders Management
  getAllOrders: async (params?: any) => {
    try {
      const res = await api.get('/orders', { params: { ...params, limit: 50 } });
      return res.data.data as IOrder[];
    } catch {
      return [];
    }
  },

  updateOrderStatus: async (id: string, status: string, note?: string) => {
    const res = await api.patch(`/orders/${id}/status`, { status, note });
    return res.data.data;
  },

  // Categories CRUD
  getAllCategories: async () => {
    const res = await api.get('/categories', { params: { all: 'true' } });
    return res.data.data as ICategory[];
  },

  createCategory: async (data: any) => {
    const res = await api.post('/categories', data);
    return res.data.data;
  },

  updateCategory: async (id: string, data: any) => {
    const res = await api.put(`/categories/${id}`, data);
    return res.data.data;
  },

  deleteCategory: async (id: string) => {
    const res = await api.delete(`/categories/${id}`);
    return res.data.data;
  },

  // Branches CRUD
  getAllBranches: async () => {
    const res = await api.get('/branches', { params: { all: 'true' } });
    return res.data.data as IBranch[];
  },

  createBranch: async (data: any) => {
    const res = await api.post('/branches', data);
    return res.data.data;
  },

  updateBranch: async (id: string, data: any) => {
    const res = await api.put(`/branches/${id}`, data);
    return res.data.data;
  },

  deleteBranch: async (id: string) => {
    const res = await api.delete(`/branches/${id}`);
    return res.data.data;
  },

  // Discounts CRUD
  getAllDiscounts: async () => {
    try {
      const res = await api.get('/discounts');
      return res.data.data;
    } catch {
      return [];
    }
  },

  createDiscount: async (data: any) => {
    const res = await api.post('/discounts', data);
    return res.data.data;
  },

  deleteDiscount: async (id: string) => {
    const res = await api.delete(`/discounts/${id}`);
    return res.data.data;
  },

  // Customers Management
  getAllCustomers: async (params?: any) => {
    try {
      const res = await api.get('/customers', { params });
      return res.data.data as IUser[];
    } catch {
      return [];
    }
  },

  getCustomerById: async (id: string) => {
    const res = await api.get(`/customers/${id}`);
    return res.data.data;
  },
};
