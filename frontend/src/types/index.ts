export interface IVariant {
  color: string;
  size: string;
  variantSku: string;
}

export interface ICategory {
  _id: string;
  name: string;
  slug: string;
  image?: string;
  isActive: boolean;
}

export interface IBranch {
  _id: string;
  name: string;
  address: string;
  phone: string;
  workingHours: string;
  isActive: boolean;
}

export interface IInventoryItem {
  _id: string;
  productId: string;
  branchId: IBranch | string;
  color: string;
  size: string;
  stock: number;
  reservedStock: number;
  lowStockThreshold: number;
  availableStock?: number;
}

export interface IProduct {
  _id: string;
  name: string;
  slug: string;
  description: string;
  sku: string;
  brand: string;
  categoryId: ICategory | string;
  gender: 'men' | 'women' | 'kids' | 'unisex';
  season: 'spring' | 'summer' | 'autumn' | 'winter' | 'all';
  price: number;
  discountPrice?: number;
  images: string[];
  variants: IVariant[];
  soldCount: number;
  rating: number;
  numReviews: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface IReview {
  _id: string;
  customerId: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  productId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface IUser {
  _id: string;
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'customer' | 'super_admin' | 'branch_admin' | 'warehouse_manager';
  branchId?: string | IBranch;
  favorites: string[];
}

export interface CartItem {
  productId: string;
  productName: string;
  slug: string;
  image: string;
  brand: string;
  color: string;
  size: string;
  quantity: number;
  unitPrice: number;
  originalPrice?: number;
  branchId: string;
  branchName: string;
  maxStock: number;
}

export interface IOrderItem {
  productId: string;
  productName: string;
  image: string;
  color: string;
  size: string;
  quantity: number;
  priceSnapshot: number;
}

export interface IOrder {
  _id: string;
  orderNumber: string;
  customerId: string | IUser;
  branchId: IBranch;
  items: IOrderItem[];
  subtotal: number;
  discountAmount: number;
  deliveryPrice: number;
  totalPrice: number;
  deliveryMethod: 'courier' | 'pickup';
  customerName: string;
  phone: string;
  city: string;
  address: string;
  comment?: string;
  paymentMethod: 'cash' | 'cod';
  paymentStatus: 'unpaid' | 'paid';
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  statusHistory: {
    status: string;
    timestamp: string;
    note?: string;
  }[];
  createdAt: string;
}

export interface CatalogFilters {
  category?: string;
  gender?: string;
  season?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  color?: string;
  size?: string;
  search?: string;
  sort?: string;
  onSaleOnly?: boolean;
  inStockOnly?: boolean;
}
