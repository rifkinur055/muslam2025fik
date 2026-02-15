import { projectId, publicAnonKey } from './info';

// Function name is determined by folder name: /supabase/functions/server/
// But all routes must be prefixed with /make-server-0c5ffbd5
const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-0c5ffbd5`;

// Suppress API configuration logs - only show once
if (!window.__API_CONFIG_LOGGED__) {
  console.log('🔧 API configured for Museum Lambung Mangkurat');
  window.__API_CONFIG_LOGGED__ = true;
}

// Helper function to make API calls
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const fullUrl = `${API_BASE_URL}${endpoint}`;
  
  // Silent mode for data fetching endpoints (suppress console logs)
  const silentEndpoints = ['/categories', '/collections', '/materials', '/notifications', '/comments', '/museum-info', '/visitors', '/knowledge-base'];
  const isSilent = silentEndpoints.some(ep => endpoint === ep || endpoint.startsWith(ep + '/'));
  
  if (!isSilent) {
    console.log(`[API] Calling ${options.method || 'GET'} ${fullUrl}`);
  }
  
  try {
    const response = await fetch(fullUrl, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${publicAnonKey}`,
        ...options.headers,
      },
    });

    if (!isSilent) {
      console.log(`[API] Response status for ${endpoint}:`, response.status);
    }
    
    // Try to get response text first
    const responseText = await response.text();
    
    // Check if response is empty
    if (!responseText || responseText.trim() === '') {
      return { success: false, error: 'Empty response from server', data: [] };
    }
    
    // Parse response as JSON (for both success and error responses)
    let parsedResponse: any = {};
    try {
      parsedResponse = JSON.parse(responseText);
    } catch (e) {
      // Silent fallback - return empty data
      return { 
        success: false, 
        error: 'Server initializing - using local data',
        data: []
      };
    }
    
    if (!response.ok) {
      // Return the error response as-is so the caller can handle it
      return parsedResponse;
    }

    // Return successful response
    return parsedResponse;
  } catch (error) {
    // Silent error handling - just return empty data
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Network error',
      data: []
    };
  }
}

// ===== CATEGORIES API =====
export const categoriesApi = {
  getAll: () => apiCall('/categories'),
  create: (data: any) => apiCall('/categories', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiCall(`/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiCall(`/categories/${id}`, {
    method: 'DELETE',
  }),
};

// ===== COLLECTIONS API =====
export const collectionsApi = {
  getAll: () => apiCall('/collections'),
  create: (data: any) => apiCall('/collections', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiCall(`/collections/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiCall(`/collections/${id}`, {
    method: 'DELETE',
  }),
};

// ===== MATERIALS API =====
export const materialsApi = {
  getAll: () => apiCall('/materials'),
  create: (data: any) => apiCall('/materials', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiCall(`/materials/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiCall(`/materials/${id}`, {
    method: 'DELETE',
  }),
};

// ===== NOTIFICATIONS API =====
export const notificationsApi = {
  getAll: () => apiCall('/notifications'),
  create: (data: any) => apiCall('/notifications', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiCall(`/notifications/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  markAllAsRead: () => apiCall('/notifications/mark-all-read', {
    method: 'PUT',
  }),
  delete: (id: number) => apiCall(`/notifications/${id}`, {
    method: 'DELETE',
  }),
};

// ===== COMMENTS API =====
export const commentsApi = {
  getAll: () => apiCall('/comments'),
  create: (data: any) => apiCall('/comments', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiCall(`/comments/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiCall(`/comments/${id}`, {
    method: 'DELETE',
  }),
};

// ===== MUSEUM INFO API =====
export const museumInfoApi = {
  get: () => apiCall('/museum-info'),
  update: (data: any) => apiCall('/museum-info', {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
};

// ===== VISITORS API =====
export const visitorsApi = {
  getAll: async () => {
    const response = await apiCall('/visitors');
    // Transform snake_case to camelCase for frontend
    if (response.success && response.data) {
      response.data = response.data.map((visitor: any) => ({
        id: visitor.id,
        name: visitor.name,
        domicile: visitor.domicile,
        numberOfPeople: visitor.number_of_people,
        visitDate: visitor.visit_date,
        visitTime: visitor.visit_time,
        timestamp: visitor.timestamp,
      }));
    }
    return response;
  },
  create: (data: any) => apiCall('/visitors', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
};

// ===== KNOWLEDGE BASE API =====
export const knowledgeBaseApi = {
  getAll: () => apiCall('/knowledge-base'),
  create: (data: any) => apiCall('/knowledge-base', {
    method: 'POST',
    body: JSON.stringify(data),
  }),
  update: (id: number, data: any) => apiCall(`/knowledge-base/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  }),
  delete: (id: number) => apiCall(`/knowledge-base/${id}`, {
    method: 'DELETE',
  }),
};