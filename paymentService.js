import { PrismaClient } from '@prisma/client';
import DodoPayments from 'dodopayments';

const prisma = new PrismaClient();

// Initialize DodoPayments client
let dodoPayments = null;

try {
  if (process.env.DODO_PAYMENTS_API_KEY) {
    dodoPayments = new DodoPayments({
      bearerToken: process.env.DODO_PAYMENTS_API_KEY,
      environment: process.env.DODO_PAYMENTS_ENV === 'production' ? 'live_mode' : 'test_mode'
    });
  } else {
    console.warn('DodoPayments not initialized - DODO_PAYMENTS_API_KEY environment variable is missing');
  }
} catch (error) {
  console.error('Failed to initialize DodoPayments:', error);
}

class PaymentService {
  /**
   * Get all products from DodoPayments (for story credit packages)
   */
  static async getProducts() {
    if (!dodoPayments) {
      return {
        success: false,
        error: 'DodoPayments is not configured'
      };
    }

    try {
      const products = await dodoPayments.products.list();
      return {
        success: true,
        products: products
      };
    } catch (error) {
      console.error('Failed to fetch products from DodoPayments:', error);
      return {
        success: false,
        error: error instanceof DodoPayments.APIError 
          ? `DodoPayments error: ${error.message}` 
          : 'Failed to fetch products'
      };
    }
  }

  /**
   * Create a checkout session for purchasing story credits
   */
  static async createCheckoutSession(userId, params) {
    if (!dodoPayments) {
      return {
        success: false,
        error: 'DodoPayments is not configured. Please set DODO_PAYMENTS_API_KEY environment variable.'
      };
    }

    try {
      // DodoPayments expects product_cart array format
      const checkoutParams = {
        product_cart: [{
          product_id: params.product_id,
          quantity: params.quantity || 1
        }],
        return_url: params.success_url || params.return_url
      };

      // Create checkout session with DodoPayments
      const checkoutSessionResponse = await dodoPayments.checkoutSessions.create(checkoutParams);

      // Create payment record in our database
      const payment = await prisma.payment.create({
        data: {
          userId: userId,
          checkoutSessionId: checkoutSessionResponse.session_id,
          amount: 2.99, // Default price per story credit
          currency: 'USD',
          status: 'pending',
          creditsToAdd: params.quantity || 1,
          purpose: 'story_credits',
          description: `${params.quantity || 1} Story Credit${(params.quantity || 1) > 1 ? 's' : ''}`,
        }
      });

      console.log('Created payment record:', payment.id);

      return {
        success: true,
        checkoutUrl: checkoutSessionResponse.checkout_url,
        sessionId: checkoutSessionResponse.session_id,
        paymentId: payment.id
      };
    } catch (error) {
      console.error('Failed to create checkout session:', error);
      return {
        success: false,
        error: error instanceof DodoPayments.APIError 
          ? `DodoPayments error: ${error.message}` 
          : 'Failed to create checkout session'
      };
    }
  }

  /**
   * Check if user can create a story (has available credits)
   */
  static async canUserCreateStory(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { clerkId: userId },
        select: {
          freeStoriesRemaining: true,
          paidStoriesRemaining: true,
        }
      });

      if (!user) return false;

      return (user.freeStoriesRemaining > 0) || (user.paidStoriesRemaining > 0);
    } catch (error) {
      console.error('Error checking user story credits:', error);
      return false;
    }
  }

  /**
   * Consume one story credit from user account
   */
  static async consumeStoryCredit(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { clerkId: userId },
        select: {
          id: true,
          freeStoriesRemaining: true,
          paidStoriesRemaining: true,
        }
      });

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      // Use free credits first, then paid credits
      if (user.freeStoriesRemaining > 0) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            freeStoriesRemaining: { decrement: 1 }
          }
        });
        console.log(`Consumed 1 free story credit for user ${userId}`);
      } else if (user.paidStoriesRemaining > 0) {
        await prisma.user.update({
          where: { id: user.id },
          data: {
            paidStoriesRemaining: { decrement: 1 }
          }
        });
        console.log(`Consumed 1 paid story credit for user ${userId}`);
      } else {
        return { success: false, error: 'No story credits available' };
      }

      return { success: true };
    } catch (error) {
      console.error('Error consuming story credit:', error);
      return { success: false, error: 'Failed to consume story credit' };
    }
  }

  /**
   * Add story credits to user account after successful payment
   */
  static async addStoryCredits(userId, credits) {
    try {
      const user = await prisma.user.findUnique({
        where: { clerkId: userId },
        select: { id: true }
      });

      if (!user) {
        return { success: false, error: 'User not found' };
      }

      await prisma.user.update({
        where: { id: user.id },
        data: {
          paidStoriesRemaining: { increment: credits }
        }
      });

      console.log(`Added ${credits} story credits to user ${userId}`);
      return { success: true };
    } catch (error) {
      console.error('Error adding story credits:', error);
      return { success: false, error: 'Failed to add story credits' };
    }
  }

  /**
   * Get user's current story credit balance
   */
  static async getUserCredits(userId) {
    try {
      const user = await prisma.user.findUnique({
        where: { clerkId: userId },
        select: {
          freeStoriesRemaining: true,
          paidStoriesRemaining: true,
        }
      });

      if (!user) {
        return {
          success: false,
          error: 'User not found'
        };
      }

      return {
        success: true,
        freeCredits: user.freeStoriesRemaining,
        paidCredits: user.paidStoriesRemaining,
        totalCredits: user.freeStoriesRemaining + user.paidStoriesRemaining
      };
    } catch (error) {
      console.error('Error getting user credits:', error);
      return {
        success: false,
        error: 'Failed to get user credits'
      };
    }
  }

  /**
   * Handle DodoPayments webhook events
   */
  static async handleWebhook(event) {
    console.log('Processing webhook event:', event.type);

    try {
      switch (event.type) {
        case 'payment.succeeded':
          return await this.handlePaymentSucceeded(event.data);
        
        case 'payment.failed':
          return await this.handlePaymentFailed(event.data);
        
        case 'payment.processing':
          return await this.handlePaymentProcessing(event.data);
        
        default:
          console.log(`Unhandled webhook event type: ${event.type}`);
          return { success: true, message: 'Event acknowledged but not processed' };
      }
    } catch (error) {
      console.error('Error processing webhook:', error);
      return { success: false, error: 'Webhook processing failed' };
    }
  }

  static async handlePaymentSucceeded(data) {
    console.log('Payment succeeded:', data);

    try {
      // Find the payment record by checkout session ID or payment ID
      let payment = await prisma.payment.findFirst({
        where: { 
          OR: [
            { checkoutSessionId: data.checkout_session_id },
            { dodoPaymentId: data.id }
          ]
        },
        include: { user: true }
      });

      if (!payment) {
        console.error('Payment record not found for payment:', data.id);
        return { success: false, error: 'Payment record not found' };
      }

      // Update payment status and DodoPayments ID
      await prisma.payment.update({
        where: { id: payment.id },
        data: { 
          status: 'completed',
          dodoPaymentId: data.id
        }
      });

      // Add story credits to user account
      const result = await this.addStoryCredits(payment.user.clerkId, payment.creditsToAdd);

      if (!result.success) {
        console.error('Failed to add credits to user:', result.error);
        return { success: false, error: result.error };
      }

      console.log(`Successfully processed payment ${payment.id} for user ${payment.user.clerkId}`);
      return { success: true };

    } catch (error) {
      console.error('Error handling payment succeeded:', error);
      return { success: false, error: 'Failed to process payment success' };
    }
  }

  static async handlePaymentProcessing(data) {
    console.log('Payment processing:', data.id);
    
    try {
      // Update payment status to processing if found
      const payment = await prisma.payment.findFirst({
        where: { 
          OR: [
            { checkoutSessionId: data.checkout_session_id },
            { dodoPaymentId: data.id }
          ]
        }
      });

      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { 
            status: 'processing',
            dodoPaymentId: data.id
          }
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error handling payment processing:', error);
      return { success: false, error: 'Failed to process payment processing event' };
    }
  }

  static async handlePaymentFailed(data) {
    console.log('Payment failed:', data);

    try {
      // Update payment status to failed
      const payment = await prisma.payment.findFirst({
        where: { dodoPaymentId: data.id }
      });

      if (payment) {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'failed' }
        });
      }

      return { success: true };
    } catch (error) {
      console.error('Error handling payment failed:', error);
      return { success: false, error: 'Failed to process payment failure' };
    }
  }
}

export { PaymentService };