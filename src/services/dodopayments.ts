import DodoPayments from 'dodopayments';

// Initialize DodoPayments client with error handling
let dodoPayments: DodoPayments | null = null;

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

export default dodoPayments;
export { DodoPayments };