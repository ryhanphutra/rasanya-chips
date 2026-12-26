import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { cartRepository } from '../repositories/cartRepository';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const EMPTY_CART = {
  cartId: null,
  items: [],
  totalQuantity: 0,
  subtotalAmount: 0,
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }
    setCartLoading(true);
    try {
      const data = await cartRepository.getCart();
      setCart(data || EMPTY_CART);
      return data || EMPTY_CART;
    } catch {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId, quantity = 1) => {
    const data = await cartRepository.addItem(productId, quantity);
    setCart(data || EMPTY_CART);
    return data;
  };

  const updateCartItem = async (productId, quantity) => {
    const data = await cartRepository.updateItem(productId, quantity);
    setCart(data || EMPTY_CART);
    return data;
  };

  const removeCartItem = async (productId) => {
    const data = await cartRepository.removeItem(productId);
    setCart(data || EMPTY_CART);
    return data;
  };

  const clearCart = async () => {
    const data = await cartRepository.clearCart();
    setCart(data || EMPTY_CART);
    return data;
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        cartCount: cart.totalQuantity || 0,
        refreshCart,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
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
