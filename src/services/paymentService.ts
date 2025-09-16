import { PrismaClient } from '@prisma/client';
import dodoPayments, { DodoPayments } from './dodopayments';
import { CheckoutSessionCreateParams } from 'dodopayments/resources/checkout-sessions';
import { WebhookEvents } from 'dodopayments/resources/webhook-events';

const prisma = new PrismaClient();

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
    if (!dodoPayments) {
      return {
        success: false,
        error: 'DodoPayments is not configured'
      };
    }

    const products = await dodoPayments.products.list();
    return {
      success: true,
      products: products
    };
  }

  /**
   * Create a checkout session for purchasing story credits
   */
  static async createCheckoutSession(userId: string, params: CheckoutSessionCreateParams) {
    if (!dodoPayments) {
      return {
        success: false,
        error: 'DodoPayments is not configured. Please set DODO_PAYMENTS_API_KEY environment variable.'
      };
    }

    // Create checkout session with DodoPayments
    const checkoutSessionResponse = await dodoPayments.checkoutSessions.create(params);

    // Get quantity from first product in cart
    const quantity = params.product_cart[0]?.quantity || 1;

    // Create payment record in our database
    const payment = await prisma.payment.create({
      data: {
        userId: userId,
        checkoutSessionId: checkoutSessionResponse.session_id,
        amount: 2.99, // Default price per story credit
        currency: 'USD',
        status: 'pending',
        creditsToAdd: quantity,
        purpose: 'story_credits',
        description: `${quantity} Story Credit${quantity > 1 ? 's' : ''}`,
      }
    });

    console.log('Created payment record:', payment.id);

    return {
      success: true,
      checkoutUrl: checkoutSessionResponse.checkout_url,
      sessionId: checkoutSessionResponse.session_id,
      paymentId: payment.id
    };
  }

  /**
   * Check if user can create a story (has available credits)
   */
  static async canUserCreateStory(userId: string): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: {
        freeStoriesRemaining: true,
        paidStoriesRemaining: true,
      }
    });

    if (!user) return false;

    return (user.freeStoriesRemaining > 0) || (user.paidStoriesRemaining > 0);
  }

  /**
   * Consume one story credit from user account
   */
  static async consumeStoryCredit(userId: string): Promise<{ success: boolean; error?: string }> {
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
  }

  /**
   * Add story credits to user account after successful payment
   */
  static async addStoryCredits(userId: string, credits: number): Promise<{ success: boolean; error?: string }> {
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
  }

  /**
   * Get user's current story credit balance
   */
  static async getUserCredits(userId: string) {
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
  }

  /**
   * Handle DodoPayments webhook events
   */
  static async handleWebhook(event: WebhookEvents.WebhookPayload) {
    console.log('Processing webhook event:', event.type);

    switch (event.type) {
        case 'payment.processing':
          return await this.handlePaymentProcessing(event.data as any);
        
        case 'payment.succeeded':
          return await this.handlePaymentSucceeded(event.data as any);
        
        case 'payment.failed':
          return await this.handlePaymentFailed(event.data as any);
        
        default:
          console.log(`Unhandled webhook event type: ${event.type}`);
          return { success: true, message: 'Event acknowledged but not processed' };
    }
  }

  private static async handlePaymentProcessing(data: any) {
    console.log('Payment processing:', data.id);
    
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
  }

  private static async handlePaymentSucceeded(data: any) {
    console.log('Payment succeeded:', data);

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
  }

  private static async handlePaymentFailed(data: any) {
    console.log('Payment failed:', data);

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
  }
}

export default PaymentService;