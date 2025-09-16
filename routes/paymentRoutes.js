import { Router } from 'express';
import express from 'express';
import { PaymentService } from '../paymentService.js';
import { Webhook } from 'standardwebhooks';

const router = Router();

router.get('/user/:userId/credits', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await PaymentService.getUserCredits(userId);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error fetching user credits:', error);
    res.status(500).json({ error: 'Failed to fetch user credits' });
  }
});

router.post('/user/:userId/consume-credit', async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await PaymentService.consumeStoryCredit(userId);
    
    if (result.success) {
      res.json({ success: true });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error consuming story credit:', error);
    res.status(500).json({ error: 'Failed to consume story credit' });
  }
});

router.get('/payments/products', async (req, res) => {
  try {
    const result = await PaymentService.getProducts();
    
    if (result.success) {
      res.json({ products: result.products });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.post('/payments/checkout', async (req, res) => {
  try {
    const { userId, productId, quantity, successUrl, cancelUrl } = req.body;
    
    if (!userId || !productId) {
      return res.status(400).json({ error: 'Missing required fields: userId, productId' });
    }

    const result = await PaymentService.createCheckoutSession(userId, {
      product_id: productId,
      quantity: quantity || 1,
      success_url: successUrl || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/success`,
      cancel_url: cancelUrl || `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/cancel`
    });
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: 'Failed to create checkout session' });
  }
});

router.post('/webhooks/dodopayments', express.raw({ type: 'application/json' }), async (req, res) => {
  try {
    const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_SECRET;
    
    if (!webhookSecret) {
      console.error('Missing webhook secret');
      return res.status(401).json({ error: 'Webhook secret not configured' });
    }

    const wh = new Webhook(webhookSecret);
    
    let payload;
    if (Buffer.isBuffer(req.body)) {
      payload = req.body;
    } else if (typeof req.body === 'string') {
      payload = req.body;
    } else {
      payload = Buffer.from(JSON.stringify(req.body));
    }
    
    const webhookHeaders = {
      "webhook-id": req.headers["webhook-id"],
      "webhook-timestamp": req.headers["webhook-timestamp"],
      "webhook-signature": req.headers["webhook-signature"]
    };
    
    wh.verify(payload, webhookHeaders);

    const payloadString = Buffer.isBuffer(payload) ? payload.toString() : payload;
    const event = JSON.parse(payloadString);
    
    const result = await PaymentService.handleWebhook(event);
    
    if (result.success) {
      res.json({ received: true });
    } else {
      console.error('Webhook processing failed:', result);
      res.status(400).json({ error: result.error || 'Unknown error' });
    }
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(400).json({ error: 'Invalid webhook payload' });
  }
});

export default router;