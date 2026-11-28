import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem } from '../types';

interface CartContextType {
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem) => void;
  removeFromCart: (productId: string, color: string, size: string, branchId: string) => void;
  updateQuantity: (
    productId: string,
    color: string,
    size: string,
    branchId: string,
    delta: number
  ) => void;
  clearCart: () => void;
  subtotal: number;
  discountSavings: number;
  totalPrice: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('stylestore_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('stylestore_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.productId === newItem.productId &&
          item.color === newItem.color &&
          item.size === newItem.size &&
          item.branchId === newItem.branchId
      );

      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = Math.min(
          updated[existingIdx].quantity + newItem.quantity,
          newItem.maxStock
        );
        updated[existingIdx] = {
          ...updated[existingIdx],
          quantity: newQty,
        };
        return updated;
      }

      return [...prev, newItem];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (
    productId: string,
    color: string,
    size: string,
    branchId: string
  ) => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(
            i.productId === productId &&
            i.color === color &&
            i.size === size &&
            i.branchId === branchId
          )
      )
    );
  };

  const updateQuantity = (
    productId: string,
    color: string,
    size: string,
    branchId: string,
    delta: number
  ) => {
    setCart((prev) =>
      prev
        .map((i) => {
          if (
            i.productId === productId &&
            i.color === color &&
            i.size === size &&
            i.branchId === branchId
          ) {
            const nextQty = i.quantity + delta;
            if (nextQty <= 0) return null;
            return {
              ...i,
              quantity: Math.min(nextQty, i.maxStock),
            };
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const subtotal = cart.reduce((sum, item) => {
    const original = item.originalPrice || item.unitPrice;
    return sum + original * item.quantity;
  }, 0);

  const totalPrice = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountSavings = Math.max(0, subtotal - totalPrice);
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        subtotal,
        discountSavings,
        totalPrice,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
