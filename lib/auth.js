// lib/auth.js
import bcrypt from 'bcryptjs';
import { PrismaClient } from './generated/prisma';

const prisma = new PrismaClient();

// Generate session token
function generateSessionToken() {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

// Hash password
export async function hashPassword(password) {
  return await bcrypt.hash(password, 12);
}

// Verify password
export async function verifyPassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

// Register new user
export async function registerUser(userData) {
  try {
    const { username, email, password, role = 'STUDENT' } = userData;
    
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          // { username },
          { email }
        ]
      }
    });
    
    if (existingUser) {
      throw new Error('User already exists with this username or email');
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password);
    
    // Create user
    const user = await prisma.user.create({
      data: {
        // username,
        email,
        password: hashedPassword,
        role,
        isActive: true,
        emailVerified: true // Set to true for simplicity
      }
    });
    
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };
  } catch (error) {
    throw error;
  }
}

// Login user
export async function loginUser(credentials) {
  try {
    const { email, password } = credentials;
    
    // Find user by username or email
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          // { username },
          { email: email }
        ],
        isActive: true
      }
    });
    
    if (!user) {
      throw new Error('Invalid credentials');
    }
    
    // Verify password
    const isValid = await verifyPassword(password, user.password);
    
    if (!isValid) {
      throw new Error('Invalid credentials');
    }
    
    // Generate session token
    const sessionToken = generateSessionToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    
    // Create session
    const session = await prisma.session.create({
      data: {
        userId: user.id,
        token: sessionToken,
        expiresAt
      }
    });
    
    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() }
    });
    
    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      },
      session: {
        token: session.token,
        expiresAt: session.expiresAt
      }
    };
  } catch (error) {
    throw error;
  }
}

// Validate session
export async function validateSession(token) {
  try {
    const session = await prisma.session.findUnique({
      where: { token },
      include: {
        user: {
          select: {
            id: true,
            // username: true,
            email: true,
            role: true,
            isActive: true
          }
        }
      }
    });
    
    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      if (session) {
        // Clean up expired session
        await prisma.session.delete({
          where: { id: session.id }
        });
      }
      return null;
    }
    
    return {
      user: session.user,
      session: {
        token: session.token,
        expiresAt: session.expiresAt
      }
    };
  } catch (error) {
    return null;
  }
}

// Logout user
export async function logoutUser(token) {
  try {
    await prisma.session.deleteMany({
      where: { token }
    });
    return true;
  } catch (error) {
    return false;
  }
}

// Get current user from token
export async function getCurrentUser(token) {
  const sessionData = await validateSession(token);
  return sessionData?.user || null;
}

// Clean up expired sessions (call this periodically)
export async function cleanupExpiredSessions() {
  try {
    await prisma.session.deleteMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    });
  } catch (error) {
    console.error('Error cleaning up expired sessions:', error);
  }
}

// ================================
// CLIENT-SIDE UTILITIES
// ================================

// Client-side auth utilities
export class AuthClient {
  constructor() {
    this.TOKEN_KEY = 'auth_token';
    this.USER_KEY = 'auth_user';
  }
  
  // Store auth data in localStorage
  storeAuth(user, token) {
    localStorage.setItem(this.TOKEN_KEY, token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }
  
  // Get stored token
  getToken() {
    return localStorage.getItem(this.TOKEN_KEY);
  }
  
  // Get stored user
  getUser() {
    const user = localStorage.getItem(this.USER_KEY);
    return user ? JSON.parse(user) : null;
  }
  
  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getToken();
  }
  
  // Clear auth data
  clearAuth() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
  }
  
  // Login method
  async login(credentials) {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }
      
      this.storeAuth(data.user, data.session.token);
      return data;
    } catch (error) {
      throw error;
    }
  }
  
  // Register method
  async register(userData) {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      
      return data;
    } catch (error) {
      throw error;
    }
  }
  
  // Logout method
  async logout() {
    try {
      const token = this.getToken();
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.clearAuth();
    }
  }
  
  // Validate current session
  async validateSession() {
    try {
      const token = this.getToken();
      if (!token) return false;
      
      const response = await fetch('/api/auth/validate', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (!response.ok) {
        this.clearAuth();
        return false;
      }
      
      const data = await response.json();
      this.storeAuth(data.user, token);
      return true;
    } catch (error) {
      this.clearAuth();
      return false;
    }
  }
  
  // Get authorization header
  getAuthHeader() {
    const token = this.getToken();
    return token ? `Bearer ${token}` : null;
  }
  
  // Make authenticated request
  async authenticatedFetch(url, options = {}) {
    const authHeader = this.getAuthHeader();
    if (!authHeader) {
      throw new Error('No authentication token available');
    }
    
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': authHeader,
      },
    });
  }
}

// Create singleton instance
export const authClient = new AuthClient();

// ================================
// API ROUTES
// ================================

// pages/api/auth/login.js
// export async function loginHandler(req, res) {
//   if (req.method !== 'POST') {
//     return res.status(405).json({ error: 'Method not allowed' });
//   }
  
//   try {
//     const { username, password } = req.body;
    
//     if (!username || !password) {
//       return res.status(400).json({ error: 'Username and password are required' });
//     }
    
//     const result = await loginUser({ username, password });
    
//     res.status(200).json(result);
//   } catch (error) {
//     res.status(401).json({ error: error.message });
//   }
// }

// pages/api/auth/register.js
export async function registerHandler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const userData = req.body;
    
    if (!userData.username || !userData.email || !userData.password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    
    const user = await registerUser(userData);
    
    res.status(201).json({ user, message: 'User created successfully' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}

// pages/api/auth/logout.js
export async function logoutHandler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.substring(7);
    await logoutUser(token);
    
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
}

// pages/api/auth/validate.js
export async function validateHandler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }
    
    const token = authHeader.substring(7);
    const sessionData = await validateSession(token);
    
    if (!sessionData) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }
    
    res.status(200).json(sessionData);
  } catch (error) {
    res.status(401).json({ error: 'Session validation failed' });
  }
}

// ================================
// MIDDLEWARE
// ================================

// Middleware to protect routes
export function requireAuth(handler) {
  return async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Authentication required' });
      }
      
      const token = authHeader.substring(7);
      const sessionData = await validateSession(token);
      
      if (!sessionData) {
        return res.status(401).json({ error: 'Invalid or expired session' });
      }
      
      // Attach user to request
      req.user = sessionData.user;
      req.session = sessionData.session;
      
      return handler(req, res);
    } catch (error) {
      return res.status(401).json({ error: 'Authentication failed' });
    }
  };
}

// Role-based access control
export function requireRole(roles) {
  return function(handler) {
    return requireAuth(async (req, res) => {
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Insufficient permissions' });
      }
      
      return handler(req, res);
    });
  };
}