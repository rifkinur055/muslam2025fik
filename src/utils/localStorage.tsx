// Utility for safe localStorage operations with quota management

export const safeLocalStorage = {
  // Get item from localStorage
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.error(`Error getting localStorage key "${key}":`, error);
      return null;
    }
  },

  // Set item to localStorage with quota error handling
  setItem: (key: string, value: string): boolean => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        console.warn('localStorage quota exceeded, attempting to clear old data...');
        
        // Try to clear old/unnecessary data
        safeLocalStorage.clearOldData();
        
        // Try again after clearing
        try {
          localStorage.setItem(key, value);
          return true;
        } catch (retryError) {
          console.error('Failed to save to localStorage even after clearing:', retryError);
          return false;
        }
      }
      console.error(`Error setting localStorage key "${key}":`, error);
      return false;
    }
  },

  // Remove item from localStorage
  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  },

  // Clear old/unnecessary data
  clearOldData: (): void => {
    try {
      // Keys that are safe to remove to free up space
      const clearableKeys = [
        'learningProgress', // Can be regenerated
        'likedCollections', // Less critical
        'dataCleared_v2', // Old version flag
        'dataCleared_v1', // Old version flag
      ];

      clearableKeys.forEach(key => {
        localStorage.removeItem(key);
      });

      console.log('Cleared old localStorage data');
    } catch (error) {
      console.error('Error clearing old data:', error);
    }
  },

  // Get localStorage usage info
  getUsageInfo: (): { used: number; available: number; percentage: number } => {
    let used = 0;
    try {
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          used += localStorage[key].length + key.length;
        }
      }
    } catch (error) {
      console.error('Error calculating localStorage usage:', error);
    }

    const available = 5 * 1024 * 1024; // Assume 5MB limit (conservative estimate)
    const percentage = (used / available) * 100;

    return { used, available, percentage };
  },

  // Clear all app data (nuclear option)
  clearAll: (): void => {
    try {
      const keysToKeep = ['isVisitorRegistered', 'currentVisitor']; // Keep visitor registration
      const allKeys = Object.keys(localStorage);
      
      allKeys.forEach(key => {
        if (!keysToKeep.includes(key)) {
          localStorage.removeItem(key);
        }
      });
      
      console.log('Cleared all localStorage data except visitor info');
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
};
