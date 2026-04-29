import axios from 'axios';

const API_BASE_URL = 'http://localhost:8082/api';

// Create axios instance with timeout and proper headers
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 second timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

 apiClient.interceptors.request.use((config) => {
   const token = localStorage.getItem('token') || sessionStorage.getItem('token');
   if (token) {
     config.headers = config.headers || {};
     config.headers.Authorization = `Bearer ${token}`;
   }
   return config;
 });

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  email: string;
  role: string;
  prenom: string;
  nom: string;
  id?: number;
}

export interface User {
  id: number;
  prenom: string;
  nom: string;
  email: string;
  role: string;
  poste?: string;
  departement?: string;
  manager?: {
    id: number;
    nom: string;
    prenom: string;
  };
  dateEmbauche?: string;
  typeContrat?: string;
  adresse?: string;
  telephone?: string;
  cin?: string;
  diplome?: string;
  statut: boolean;
  dateCreation: string;
  dateModification?: string;
}

export interface UserCreationRequest {
  prenom: string;
  nom: string;
  email: string;
  password: string;
  role: string;
  poste?: string;
  departement?: string;
  managerId?: number;
  dateEmbauche?: string;
  typeContrat?: string;
  adresse?: string;
  telephone?: string;
  cin?: string;
  diplome?: string;
}

class ApiService {
  private token: string | null = null;
  public apiClient: any;

  constructor() {
    this.apiClient = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000, // 30 second timeout
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.apiClient.interceptors.request.use(
      (config: any) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error: any) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle 401 errors
    this.apiClient.interceptors.response.use(
      (response: any) => response,
      (error: any) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, clear it and redirect to login
          this.clearToken();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string) {
    this.token = token;
    // Stocker dans localStorage et sessionStorage pour la persistance
    localStorage.setItem('token', token);
    sessionStorage.setItem('token', token);
  }

  getToken(): string | null {
    if (!this.token) {
      // Essayer localStorage d'abord, puis sessionStorage
      this.token = localStorage.getItem('token') || sessionStorage.getItem('token');
    }
    return this.token;
  }

  clearToken() {
    this.token = null;
    // Nettoyer les deux stockages
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
  }

  private getAuthHeaders() {
    const token = this.getToken();
    if (!token) {
      console.error('No token found in storage');
      return {};
    }
    return { Authorization: `Bearer ${token}` };
  }

  // Authentication endpoints
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await this.apiClient.post('/auth/login', credentials);
    const { token, email, role, prenom, nom } = response.data;
    this.setToken(token);
    return { token, email, role, prenom, nom };
  }

  async logout(): Promise<void> {
    this.clearToken();
  }

  async forgotPassword(email: string): Promise<string> {
    const response = await this.apiClient.post('/auth/forgot-password', email, {
      headers: { 'Content-Type': 'text/plain' }
    });
    return response.data;
  }

  async resetPassword(token: string, password: string): Promise<string> {
    const response = await this.apiClient.post('/auth/reset-password', {
      token,
      password
    });
    return response.data;
  }

  // User management endpoints (US 1.1 & US 1.2)
  async getAllUsers(): Promise<User[]> {
    try {
      const response = await this.apiClient.get('/users', {
        headers: this.getAuthHeaders(),
        maxContentLength: 1000000, // 1MB max
        maxBodyLength: 1000000
      });
      return response.data;
    } catch (error: any) {
      console.error('API Error in getAllUsers:', error);
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout - please try again');
      }
      throw error;
    }
  }

  async createUser(userData: UserCreationRequest): Promise<string> {
    const payload: any = { ...userData };

    Object.keys(payload).forEach((key) => {
      if (payload[key] === '') {
        delete payload[key];
      }
    });

    if (typeof payload.dateEmbauche === 'string') {
      const v = payload.dateEmbauche.trim();
      if (v) {
        payload.dateEmbauche = `${v}T00:00:00`;
      } else {
        delete payload.dateEmbauche;
      }
    }

    const response = await this.apiClient.post('/users', payload, {
      headers: this.getAuthHeaders()
    });
    return response.data;
  }

  async updateUserRole(id: number, newRole: string): Promise<string> {
    const response = await this.apiClient.put(`/users/${id}/role`, null, {
      params: { role: newRole },
      headers: this.getAuthHeaders()
    });
    return response.data;
  }

  async updateUserStatus(id: number, newStatus: boolean): Promise<User> {
    const response = await this.apiClient.put(`/users/${id}/status`, null, {
      params: { status: newStatus },
      headers: this.getAuthHeaders()
    });
    return response.data;
  }

  async deleteUser(id: number): Promise<void> {
    await this.apiClient.delete(`/users/${id}`, {
      headers: this.getAuthHeaders()
    });
  }
}

const apiService = new ApiService();

// Notification API functions
export const notificationsApi = {
  // Get all notifications
  getNotifications: async () => {
    const response = await apiClient.get('/notifications');
    return response.data;
  },

  // Mark notification as read
  markNotificationAsRead: async (id: number) => {
    const response = await apiClient.put(`/notifications/${id}/read`);
    return response.data;
  },

  // Delete notification
  deleteNotification: async (id: number) => {
    const response = await apiClient.delete(`/notifications/${id}`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    const response = await apiClient.put('/notifications/read-all');
    return response.data;
  },
};

export default apiService;
