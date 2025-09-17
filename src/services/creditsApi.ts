// Frontend API client for credits - makes secure calls to backend endpoints

export interface CreditProduct {
  product_id: string;
  name?: string | null;
  description?: string | null;
  price?: number | null;
  price_detail?: {
    price: number;
    currency: string;
    payment_frequency_interval?: string;
  } | null;
}

export interface ProductsResponse {
  success: boolean;
  products?: {
    items: CreditProduct[];
  };
  error?: string;
}

export interface CheckoutRequest {
  product_cart: Array<{
    product_id: string;
    quantity: number;
  }>;
  return_url: string;
  metadata: {
    userId: string;
    credits: string;
    cancelUrl?: string;
  };
}

export interface CheckoutResponse {
  success: boolean;
  checkoutUrl?: string;
  sessionId?: string;
  error?: string;
}

export interface UserCredits {
  success: boolean;
  freeCredits?: number;
  paidCredits?: number;
  totalCredits?: number;
  error?: string;
}

export class CreditsApi {
  private static async getAuthHeaders() {
    // Get Clerk token for authenticated requests
    const token = await window.Clerk?.session?.getToken();
    return {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    };
  }

  /**
   * Get available credit products from backend
   */
  static async getProducts(): Promise<ProductsResponse> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch('/api/payments/products', {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP ${response.status}: Failed to fetch products`
        };
      }

      const data = await response.json();
      return {
        success: true,
        products: data
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      return {
        success: false,
        error: 'Network error while fetching products'
      };
    }
  }

  /**
   * Create checkout session through backend
   */
  static async createCheckoutSession(userId: string, params: CheckoutRequest): Promise<CheckoutResponse> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch('/api/payments/checkout', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          productId: params.product_cart[0].product_id,
          quantity: params.product_cart[0].quantity,
          successUrl: params.return_url,
          cancelUrl: params.metadata.cancelUrl,
          userId: params.metadata.userId,
          credits: params.metadata.credits
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return {
          success: false,
          error: errorData.error || `HTTP ${response.status}: Checkout failed`
        };
      }

      const data = await response.json();
      return {
        success: true,
        checkoutUrl: data.checkoutUrl,
        sessionId: data.sessionId
      };
    } catch (error) {
      console.error('Error creating checkout session:', error);
      return {
        success: false,
        error: 'Network error while creating checkout'
      };
    }
  }

  /**
   * Get user's current credit balance
   */
  static async getUserCredits(userId: string): Promise<UserCredits> {
    try {
      const headers = await this.getAuthHeaders();
      const response = await fetch(`/api/users/${userId}/credits`, {
        method: 'GET',
        headers
      });

      if (!response.ok) {
        return {
          success: false,
          error: `HTTP ${response.status}: Failed to fetch credits`
        };
      }

      const data = await response.json();
      return {
        success: true,
        freeCredits: data.freeCredits || 0,
        paidCredits: data.paidCredits || 0,
        totalCredits: data.totalCredits || 0
      };
    } catch (error) {
      console.error('Error fetching user credits:', error);
      return {
        success: false,
        error: 'Network error while fetching credits'
      };
    }
  }
}