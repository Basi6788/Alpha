// .env se variables fetch kar rahe hain
const API_URL = process.env.EXPO_PUBLIC_API_URL;
const API_KEY = process.env.EXPO_PUBLIC_API_KEY;

// Global Headers jo har request ke sath jayenge (Security ke liye)
const headers = {
  'Content-Type': 'application/json',
  'x-api-key': API_KEY as string,
};

// ==========================================
// 1. TYPES & INTERFACES
// ==========================================
export interface Store {
  id: string;
  name: string;
  store_slug?: string;
  logo_url?: string;
  is_verified?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  price: number;
  compare_price?: number | null;
  images: string[];
  sold_count?: number | null;
  store_id?: string;
  category_id?: string | null;
  stores?: Store | null;
}

export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  image_url: string;
  link_url: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  product?: Product;
}

export interface Address {
  id: string;
  full_name: string;
  phone: string;
  address_line1: string;
  city: string;
  is_default: boolean;
}

// ==========================================
// 2. PRODUCTS API
// ==========================================
export const productsApi = {
  getTrending: async (): Promise<Product[]> => {
    try {
      const response = await fetch(`${API_URL}/products/trending`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error fetching trending products:", error);
      return [];
    }
  },
  getById: async (id: string): Promise<Product | null> => {
    try {
      const response = await fetch(`${API_URL}/products/${id}`, { headers });
      const json = await response.json();
      return json.data || null;
    } catch (error) {
      console.error(`Error fetching product ${id}:`, error);
      return null;
    }
  },
  search: async (query: string): Promise<Product[]> => {
    try {
      const response = await fetch(`${API_URL}/products/search?q=${query}`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error searching products:", error);
      return [];
    }
  }
};

// ==========================================
// 3. CONTENT API (Banners, Categories)
// ==========================================
export const contentApi = {
  getSlides: async (): Promise<HeroSlide[]> => {
    try {
      const response = await fetch(`${API_URL}/hero-slides`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error fetching slides:", error);
      return [];
    }
  },
  getCategories: async (): Promise<any[]> => {
    try {
      const response = await fetch(`${API_URL}/categories`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error fetching categories:", error);
      return [];
    }
  }
};

// ==========================================
// 4. WISHLIST API
// ==========================================
export const wishlistApi = {
  toggle: async (userId: string, productId: string) => {
    try {
      const response = await fetch(`${API_URL}/wishlist/toggle`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ user_id: userId, product_id: productId }),
      });
      return await response.json();
    } catch (error) {
      console.error("Error toggling wishlist:", error);
      return null;
    }
  },
  getUserWishlist: async (userId: string): Promise<Product[]> => {
    try {
      const response = await fetch(`${API_URL}/wishlist/${userId}`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      return [];
    }
  }
};

// ==========================================
// 5. STORE API (Vendors & Follows)
// ==========================================
export const storeApi = {
  getById: async (storeId: string): Promise<Store | null> => {
    try {
      const response = await fetch(`${API_URL}/stores/${storeId}`, { headers });
      const json = await response.json();
      return json.data || null;
    } catch (error) {
      console.error("Error fetching store:", error);
      return null;
    }
  },
  toggleFollow: async (userId: string, storeId: string) => {
    try {
      const response = await fetch(`${API_URL}/store-follows/toggle`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ user_id: userId, store_id: storeId }),
      });
      return await response.json();
    } catch (error) {
      console.error("Error toggling follow:", error);
      return null;
    }
  }
};

// ==========================================
// 6. CART API
// ==========================================
export const cartApi = {
  getCart: async (userId: string): Promise<CartItem[]> => {
    try {
      const response = await fetch(`${API_URL}/cart/${userId}`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error fetching cart:", error);
      return [];
    }
  },
  addToCart: async (userId: string, productId: string, quantity: number = 1) => {
    try {
      const response = await fetch(`${API_URL}/cart/add`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ user_id: userId, product_id: productId, quantity }),
      });
      return await response.json();
    } catch (error) {
      console.error("Error adding to cart:", error);
      return null;
    }
  },
  updateQuantity: async (cartItemId: string, quantity: number) => {
    try {
      const response = await fetch(`${API_URL}/cart/update/${cartItemId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ quantity }),
      });
      return await response.json();
    } catch (error) {
      console.error("Error updating cart quantity:", error);
      return null;
    }
  },
  removeItem: async (cartItemId: string) => {
    try {
      const response = await fetch(`${API_URL}/cart/remove/${cartItemId}`, {
        method: 'DELETE',
        headers,
      });
      return await response.json();
    } catch (error) {
      console.error("Error removing cart item:", error);
      return null;
    }
  }
};

// ==========================================
// 7. ORDERS & CHECKOUT API
// ==========================================
export const ordersApi = {
  getUserOrders: async (userId: string) => {
    try {
      const response = await fetch(`${API_URL}/orders/user/${userId}`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error fetching orders:", error);
      return [];
    }
  },
  createOrder: async (orderData: any) => {
    try {
      const response = await fetch(`${API_URL}/orders/create`, {
        method: 'POST',
        headers,
        body: JSON.stringify(orderData),
      });
      return await response.json();
    } catch (error) {
      console.error("Error creating order:", error);
      return null;
    }
  }
};

// ==========================================
// 8. USER ADDRESSES API
// ==========================================
export const addressApi = {
  getUserAddresses: async (userId: string): Promise<Address[]> => {
    try {
      const response = await fetch(`${API_URL}/addresses/${userId}`, { headers });
      const json = await response.json();
      return json.data || [];
    } catch (error) {
      console.error("Error fetching addresses:", error);
      return [];
    }
  },
  addAddress: async (addressData: any) => {
    try {
      const response = await fetch(`${API_URL}/addresses/add`, {
        method: 'POST',
        headers,
        body: JSON.stringify(addressData),
      });
      return await response.json();
    } catch (error) {
      console.error("Error adding address:", error);
      return null;
    }
  }
};

