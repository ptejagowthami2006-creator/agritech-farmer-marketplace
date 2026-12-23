import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('agritech_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('agritech_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product._id);
      const unitPrice = product.discountedPrice ?? product.price;
      if (idx > -1) {
        const next = [...prev];
        const newQty = Math.min(product.quantity, next[idx].quantity + quantity);
        next[idx] = { ...next[idx], quantity: newQty, maxQuantity: product.quantity, price: unitPrice };
        return next;
      }
      return [
        ...prev,
        {
          productId: product._id,
          name: product.name,
          category: product.category,
          price: unitPrice,
          originalPrice: product.price,
          unit: product.unit,
          image: product.images?.[0] || '',
          sellerId: product.seller?._id || product.seller,
          sellerName: product.seller?.name || 'Verified Farmer',
          quantity: Math.min(product.quantity, quantity),
          maxQuantity: product.quantity,
        },
      ];
    });
  };

  const updateQuantity = (productId, quantity) => {
    setItems((prev) =>
      prev
        .map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.max(0, Math.min(i.maxQuantity || 999, quantity)) }
            : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        itemCount,
        totalAmount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
