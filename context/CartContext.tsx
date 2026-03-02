import React, { createContext, useState, useContext } from 'react';

// 📦 Item ka structure (DB Schema ke mutabiq)
export interface CartItem {
  id: string | number;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  delivery_fee: number; // 👈 DB se aayegi, free hai tu 0
}

// 🧾 Order Summary ka structure
export interface OrderSummary {
  subTotal: number;
  deliveryFee: number;
  grandTotal: number;
  checkoutItems: CartItem[];
}

interface CartContextType {
  // 🛒 Cart States & Functions
  items: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string | number) => void;
  increaseQuantity: (id: string | number) => void;
  decreaseQuantity: (id: string | number) => void;
  clearCart: () => void;
  
  // ⚡ Buy Now States & Functions
  buyNowItem: CartItem | null;
  triggerBuyNow: (item: CartItem) => void;
  clearBuyNow: () => void;
  
  // 🛣️ Checkout & Summary
  checkoutMode: 'cart' | 'buy_now';
  setCheckoutMode: (mode: 'cart' | 'buy_now') => void;
  getOrderSummary: () => OrderSummary;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  // 🛒 Main Cart State
  const [items, setItems] = useState<CartItem[]>([]);
  
  // ⚡ Direct Buy Now State (Bina cart me add kiye direct khareedne ke liye)
  const [buyNowItem, setBuyNowItem] = useState<CartItem | null>(null);
  
  // 🛣️ Pata lagane ke liye ke user Checkout par kahan se aaya hai
  const [checkoutMode, setCheckoutMode] = useState<'cart' | 'buy_now'>('cart');

  // ================= CART LOGIC ================= //
  
  const addToCart = (newItem: CartItem) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) =>
          i.id === newItem.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string | number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const increaseQuantity = (id: string | number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const decreaseQuantity = (id: string | number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id && item.quantity > 1
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  // ================= BUY NOW LOGIC ================= //
  
  const triggerBuyNow = (item: CartItem) => {
    setBuyNowItem(item);
    setCheckoutMode('buy_now'); // Mode change kar diya taake summary sahi calculate ho
  };

  const clearBuyNow = () => {
    setBuyNowItem(null);
    setCheckoutMode('cart'); // Wapis default mode par le aaye
  };

  // ================= ORDER SUMMARY LOGIC ================= //
  
  // 🧮 Ye function checkout page ya cart par exact math nikal kar dega
  const getOrderSummary = (): OrderSummary => {
    let subTotal = 0;
    let deliveryFee = 0;
    let checkoutItems: CartItem[] = [];

    if (checkoutMode === 'buy_now' && buyNowItem) {
      // ⚡ BUY NOW MATH: Sirf ek item ka hisab hoga
      checkoutItems = [buyNowItem];
      subTotal = buyNowItem.price * buyNowItem.quantity;
      
      // Delivery fee ko quantity se multiply kar diya (Agar fee 50 hai aur qty 2 hai tu 100 ho jayega)
      deliveryFee = (buyNowItem.delivery_fee || 0) * buyNowItem.quantity; 

    } else {
      // 🛒 CART MATH: Pooray cart ke items ka hisab hoga
      checkoutItems = items;
      
      // Subtotal (Price * Quantity)
      subTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      
      // Delivery Fee (Fee * Quantity har item ke liye)
      deliveryFee = items.reduce((acc, item) => acc + ((item.delivery_fee || 0) * item.quantity), 0);
    }

    const grandTotal = subTotal + deliveryFee;

    return {
      subTotal,
      deliveryFee,
      grandTotal,
      checkoutItems
    };
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        increaseQuantity,
        decreaseQuantity,
        clearCart,
        
        buyNowItem,
        triggerBuyNow,
        clearBuyNow,
        
        checkoutMode,
        setCheckoutMode,
        getOrderSummary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};
