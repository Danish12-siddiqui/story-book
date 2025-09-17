import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@clerk/clerk-react';
import { Check, Star, Loader, Coins, CreditCard, AlertTriangle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from './common/Header';
import { CreditsApi } from '../services/creditsApi';

// Product types - using any to avoid complex DodoPayments type conflicts


interface CreditPackage {
  id: string;
  name: string;
  credits: number;
  price: string;
  description: string;
  features: string[];
  isPopular?: boolean;
  productId?: string;
}

interface UserCredits {
  freeCredits: number;
  paidCredits: number;
  totalCredits: number;
}

const CreditsScreen: React.FC = () => {
  const { userId } = useAuth();
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [userCredits, setUserCredits] = useState<UserCredits | null>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [loadingCredits, setLoadingCredits] = useState(true);

  // Default credit packages if no products are available
  const defaultPackages: CreditPackage[] = [
    {
      id: 'starter',
      name: 'Starter Pack',
      credits: 10,
      price: '$4.99',
      description: 'Perfect for trying out our service',
      features: [
        '10 story credits',
        'All story themes available',
        'High-quality illustrations'
      ]
    },
    {
      id: 'popular',
      name: 'Popular Pack',
      credits: 25,
      price: '$9.99',
      description: 'Our most popular choice',
      features: [
        '25 story credits',
        'All story themes available',
        'High-quality illustrations',
        'Priority generation'
      ],
      isPopular: true
    },
    {
      id: 'value',
      name: 'Value Pack',
      credits: 50,
      price: '$17.99',
      description: 'Best value for regular users',
      features: [
        '50 story credits',
        'All story themes available',
        'High-quality illustrations',
        'Priority generation',
        'Bulk savings'
      ]
    }
  ];

  useEffect(() => {
    fetchUserCredits();
    fetchProducts();
  }, []);

  const fetchUserCredits = async () => {
    if (!userId) return;
    
    try {
      const result = await CreditsApi.getUserCredits(userId);
      if (result.success) {
        setUserCredits({
          freeCredits: result.freeCredits || 0,
          paidCredits: result.paidCredits || 0,
          totalCredits: result.totalCredits || 0
        });
      } else {
        console.error('Failed to fetch user credits:', result.error);
      }
    } catch (error) {
      console.error('Failed to fetch user credits:', error);
    } finally {
      setLoadingCredits(false);
    }
  };

  const fetchProducts = async () => {
    try {
      console.log('Fetching products from CreditsApi...');
      const result = await CreditsApi.getProducts();
      console.log('Products result:', result);
      
      if (result.success && result.products) {
        // Handle the case where products might be an array or have an items property
        const productItems = Array.isArray(result.products) 
          ? result.products 
          : result.products.items || [];
        console.log('Product items:', productItems);
        setProducts(productItems);
      } else {
        console.log('No products found or fetch failed:', result);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoadingProducts(false);
    }
  };

  const transformProductToPackage = (product: any): CreditPackage => {
    const priceAmount = product.price_detail?.price || product.price || 0;
    const credits = extractCreditsFromName(product.name) || 10;
    
    return {
      id: product.product_id,
      name: product.name,
      credits: credits,
      price: `$${(priceAmount / 100).toFixed(2)}`,
      description: product.description || 'Story credit package',
      features: [
        `${credits} story credits`,
        'All story themes available',
        'High-quality illustrations',
        'Never expires'
      ],
      productId: product.product_id
    };
  };

  const extractCreditsFromName = (name: string | null | undefined): number => {
    if (!name) return 10;
    const match = name.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : 10;
  };

  const handlePurchase = async (creditPackage: CreditPackage) => {
    if (!userId) {
      console.error('Please sign in to purchase credits.');
      return;
    }

    setLoadingPlan(creditPackage.id);
    
    try {
      // If this is a Dodo Payments product, create checkout session
      if (creditPackage.productId) {
        const result = await CreditsApi.createCheckoutSession(userId, {
          product_cart: [{
            product_id: creditPackage.productId,
            quantity: 1
          }],
          return_url: `${window.location.origin}/library?purchase=success`,
          metadata: {
            userId: userId,
            credits: creditPackage.credits.toString(),
            cancelUrl: `${window.location.origin}/credits?purchase=cancelled`
          }
        });

        if (result.success) {
          window.location.href = result.checkoutUrl;
        } else {
          throw new Error(result.error);
        }
      } else {
        // Handle default packages - redirect to a simple payment page or integrate with existing system
        window.location.href = `/payment?package=${encodeURIComponent(creditPackage.id)}&credits=${creditPackage.credits}&amount=${encodeURIComponent(creditPackage.price)}`;
      }
    } catch (error) {
      console.error('Failed to create checkout session:', error);
      console.error('Failed to start checkout. Please try again.');
    } finally {
      setLoadingPlan(null);
    }
  };

  const getCreditStatusColor = () => {
    const totalCredits = userCredits?.totalCredits ?? 0;
    if (loadingCredits) return "text-gray-500";
    if (totalCredits <= 0) return "text-red-500";
    if (totalCredits < 5) return "text-yellow-500";
    return "text-green-500";
  };

  const getCreditStatusIcon = () => {
    const totalCredits = userCredits?.totalCredits ?? 0;
    if (loadingCredits) return <Coins className="w-5 h-5" />;
    if (totalCredits <= 0) return <AlertTriangle className="w-5 h-5" />;
    if (totalCredits < 5) return <AlertTriangle className="w-5 h-5" />;
    return <Coins className="w-5 h-5" />;
  };

  // Transform products to credit packages or use defaults
  const creditPackages = products.length > 0 
    ? products.map(transformProductToPackage)
    : defaultPackages;

  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      
      <div className="max-w-6xl mx-auto py-8 px-4">
        {/* Back button and header */}
        <div className="flex items-center mb-8">
          <Link 
            to="/library"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Library</span>
          </Link>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Purchase Story Credits
          </h1>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Create more amazing stories for your children. Each credit allows you to generate one complete story.
          </p>
        </div>

        {/* Current Credits Display */}
        <div className="mb-12">
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className={`flex items-center space-x-2 ${getCreditStatusColor()}`}>
                    {getCreditStatusIcon()}
                    <span className="font-medium">Your Credits</span>
                  </div>
                </div>
                <div className="text-right">
                  {loadingCredits ? (
                    <div className="flex items-center justify-end">
                      <Loader className="w-5 h-5 animate-spin text-gray-400 mr-2" />
                      <span className="text-sm text-gray-500">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-bold text-gray-900">
                        {userCredits?.totalCredits ?? 0}
                      </div>
                      <div className="text-sm text-gray-500">
                        credits remaining
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              {!loadingCredits && (
                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex justify-between">
                    <span>Free credits:</span>
                    <span className="font-medium">{userCredits?.freeCredits ?? 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Purchased credits:</span>
                    <span className="font-medium">{userCredits?.paidCredits ?? 0}</span>
                  </div>
                </div>
              )}

              {/* Progress bar for visual representation */}
              {!loadingCredits && (
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        (userCredits?.totalCredits ?? 0) <= 0 
                          ? 'bg-red-500 w-0' 
                          : (userCredits?.totalCredits ?? 0) < 5 
                          ? 'bg-yellow-500' 
                          : 'bg-green-500'
                      }`}
                      style={{ 
                        width: `${Math.min(100, Math.max(5, ((userCredits?.totalCredits ?? 0) / 50) * 100))}%` 
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>0</span>
                    <span>50+</span>
                  </div>
                </div>
              )}

              {/* Call to action for users with no credits */}
              {!loadingCredits && (userCredits?.totalCredits ?? 0) <= 0 && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-center text-amber-700">
                    <Coins className="w-4 h-4 mr-2" />
                    <span className="text-sm font-medium">Ready to create stories?</span>
                  </div>
                  <p className="text-amber-600 text-xs mt-1">
                    Purchase credits below to start creating amazing stories!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Credit Packages */}
        {loadingProducts ? (
          <div className="text-center py-12">
            <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-gray-400" />
            <p className="text-gray-500">Loading credit packages...</p>
          </div>
        ) : (
          <>
            {products.length === 0 && (
              <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
                <p className="text-blue-700 text-sm">
                  <strong>Note:</strong> No Dodo Payments products configured. Using default packages below.
                </p>
                <p className="text-blue-600 text-xs mt-1">
                  To use Dodo Payments, configure products in your Dodo Payments dashboard and ensure API keys are set.
                </p>
              </div>
            )}
            <div className="grid md:grid-cols-3 gap-8 mb-12">
              {creditPackages.map((creditPackage, index) => (
              <motion.div
                key={creditPackage.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className={`relative border rounded-2xl p-8 flex flex-col bg-white shadow-sm ${
                  creditPackage.isPopular
                    ? "border-blue-500 shadow-lg"
                    : "border-gray-200"
                }`}
              >
                {creditPackage.isPopular && (
                  <div className="absolute top-0 -translate-y-1/2 w-full flex justify-center">
                    <div className="bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold flex items-center space-x-2">
                      <Star className="w-4 h-4" />
                      <span>Most Popular</span>
                    </div>
                  </div>
                )}

                <div className="flex-grow">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    {creditPackage.name}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {creditPackage.description}
                  </p>
                  <div className="mb-8">
                    <span className="text-4xl font-extrabold text-gray-900">
                      {creditPackage.price}
                    </span>
                    <div className="text-sm text-gray-500 mt-1">
                      {creditPackage.credits} credits • ${(parseFloat(creditPackage.price.replace('$', '')) / creditPackage.credits).toFixed(2)} per credit
                    </div>
                  </div>
                  <ul className="space-y-3">
                    {creditPackage.features.map((feature, i) => (
                      <li key={i} className="flex items-center space-x-3">
                        <div className="bg-green-100 rounded-full p-1">
                          <Check className="w-4 h-4 text-green-500" />
                        </div>
                        <span className="text-gray-600">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handlePurchase(creditPackage)}
                  disabled={loadingPlan === creditPackage.id}
                  className={`w-full mt-8 py-3 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 ${
                    creditPackage.isPopular
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "bg-gray-800 text-white hover:bg-gray-900"
                  }`}
                >
                  {loadingPlan === creditPackage.id ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Processing...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" />
                      <span>Purchase Credits</span>
                    </>
                  )}
                </motion.button>
              </motion.div>
              ))}
            </div>
          </>
        )}

        {/* Additional Information */}
        <div className="bg-white rounded-lg p-8 border border-gray-200 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">About Story Credits</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">How Credits Work</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Each story generation uses 1 credit</li>
                <li>• Credits never expire</li>
                <li>• Free credits are used first</li>
                <li>• All story themes included</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-3">Secure Payment</h3>
              <ul className="space-y-2 text-gray-600">
                <li>• Powered by Dodo Payments</li>
                <li>• All major credit cards accepted</li>
                <li>• Secure encrypted transactions</li>
                <li>• Instant credit delivery</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditsScreen;