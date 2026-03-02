import * as SecureStore from 'expo-secure-store';

// 🛑 Clerk ka TokenCache nikal diya

export const secureStorage = {
  async saveItem(key: string, value: string) {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch (error) {
      console.error("SecureStore save error: ", error);
    }
  },

  async getItem(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch (error) {
      console.error("SecureStore get error: ", error);
      return null;
    }
  },

  async deleteItem(key: string) {
    try {
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error("SecureStore delete error: ", error);
    }
  }
};
