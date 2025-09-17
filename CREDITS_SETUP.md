# Credits Screen Setup Guide

## 🎯 Issues Fixed

### 1. **Subtle Alert Design**
- Changed from red alert to amber/yellow color scheme
- Used `Coins` icon instead of warning triangle
- Softer messaging: "Ready to create stories?" instead of "No credits remaining"

### 2. **Default Package Handling**
- Added informational notice when no Dodo Payments products are configured
- Better error messaging for non-configured products
- Added console logging for debugging product fetching

## 🛠️ Setting Up Dodo Payments Products

To get rid of the "not available" message and use real Dodo Payments checkout:

### Step 1: Create Products in Dodo Payments Dashboard
1. Log into your Dodo Payments dashboard
2. Create products with these naming conventions (the component extracts credit numbers from names):
   - "10 Story Credits" - $4.99
   - "25 Story Credits" - $9.99  
   - "50 Story Credits" - $17.99

### Step 2: Verify API Configuration
Make sure these environment variables are set in your `.env.local`:
```env
DODO_PAYMENTS_API_KEY=your_api_key_here
DODO_PAYMENTS_ENV=test_mode
```

### Step 3: Backend Route Testing
Test your products endpoint:
```bash
curl -X GET "http://localhost:3000/api/payments/products" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Step 4: Check Console Logs
Open browser dev tools when visiting `/credits` to see:
- "Fetching products from PaymentService..."
- "Products result: ..." 
- "Product items: ..."

## 🔧 Troubleshooting

### If you see "No Dodo Payments products configured":
1. Check if `PaymentService.getProducts()` is returning products
2. Verify your backend `/api/payments/products` route exists
3. Ensure Dodo Payments API keys are correctly configured

### If products load but "not available" appears:
- Products from Dodo Payments will have `productId` set
- Default packages (fallback) don't have `productId` and show the "not available" message

### To use default packages temporarily:
You can modify the `handlePurchase` function to integrate with your existing payment system instead of Dodo Payments for the default packages.

## 🎨 Visual Improvements Made

- **Amber Alert**: More inviting color scheme for zero credits
- **Better Messaging**: "Ready to create stories?" instead of alarming text
- **Info Banner**: Explains when default packages are showing
- **Debugging**: Console logs help diagnose product loading issues

The credit screen now provides a much more pleasant user experience while being practical for development and debugging!