const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export interface StoryCreditsCheckoutRequest {
  productId: string;
  quantity?: number;
  successUrl?: string;
  cancelUrl?: string;
}

export interface StoryCreditsCheckoutResponse {
  checkoutUrl: string;
  sessionId: string;
}

export class PaymentService {
  /**
   * Get all products from DodoPayments (for story credit packages)
   */
  static async getProducts() {
    try {
      const response = await fetch(`${API_BASE_URL}/payments/products`);
      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Failed to fetch products'
        };
      }
      
      return {
        success: true,
        products: data.products
      };
    } catch (error) {
      return {
        success: false,
        error: 'Network error: Failed to fetch products'
      };
    }
  }

  /**
   * Create a checkout session for purchasing story credits
   */
  static async createCheckoutSession(userId: string, params: { productId: string; quantity?: number; successUrl?: string; cancelUrl?: string }) {
    try {
      const response = await fetch(`${API_BASE_URL}/payments/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          productId: params.productId,
          quantity: params.quantity || 1,
          successUrl: params.successUrl,
          cancelUrl: params.cancelUrl
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Failed to create checkout session'
        };
      }

      return {
        success: true,
        checkoutUrl: data.checkoutUrl,
        sessionId: data.sessionId,
        paymentId: data.paymentId
      };
    } catch (error) {
      return {
        success: false,
        error: 'Network error: Failed to create checkout session'
      };
    }
  }

  /**
   * Check if user can create a story (has available credits)
   */
  static async canUserCreateStory(userId: string): Promise<boolean> {
    try {
      const credits = await this.getUserCredits(userId);
      if (!credits.success) return false;
      
      return credits.totalCredits > 0;
    } catch (error) {
      return false;
    }
  }

  /**
   * Consume one story credit from user account
   */
  static async consumeStoryCredit(userId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/user/${userId}/consume-credit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Failed to consume credit'
        };
      }

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: 'Network error: Failed to consume credit'
      };
    }
  }


  /**
   * Get user's current story credit balance
   */
  static async getUserCredits(userId: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/user/${userId}/credits`);
      const data = await response.json();
      
      if (!response.ok) {
        return {
          success: false,
          error: data.error || 'Failed to get user credits'
        };
      }

      return data;
    } catch (error) {
      return {
        success: false,
        error: 'Network error: Failed to get user credits'
      };
    }
  }

}

export default PaymentService;