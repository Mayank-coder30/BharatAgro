'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  CreditCard,
  CheckCircle,
  XCircle,
  ArrowLeft,
  Wallet,
  Building,
  Smartphone,
  Shield,
  Lock,
  AlertCircle
} from 'lucide-react';

function PaymentPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [orderData, setOrderData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [error, setError] = useState('');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });

  useEffect(() => {
    // Get order data from URL params
    const amount = searchParams.get('amount');
    const items = searchParams.get('items');
    const orderId = searchParams.get('orderId');

    if (amount && items) {
      setOrderData({
        amount: parseFloat(amount),
        items: parseInt(items),
        orderId: orderId || `ORD${Date.now()}`
      });
    } else {
      // If no data, redirect back
      router.push('/dashboard/buyer');
    }
  }, [searchParams, router]);

  const handleCardChange = (field, value) => {
    let formattedValue = value;
    
    if (field === 'number') {
      // Format card number with spaces
      formattedValue = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      if (formattedValue.length > 19) return;
    } else if (field === 'expiry') {
      // Format expiry as MM/YY
      formattedValue = value.replace(/\D/g, '');
      if (formattedValue.length >= 2) {
        formattedValue = formattedValue.slice(0, 2) + '/' + formattedValue.slice(2, 4);
      }
      if (formattedValue.length > 5) return;
    } else if (field === 'cvv') {
      formattedValue = value.replace(/\D/g, '').slice(0, 3);
    }

    setCardDetails(prev => ({ ...prev, [field]: formattedValue }));
  };

  const validatePayment = () => {
    if (paymentMethod === 'card') {
      if (!cardDetails.number || cardDetails.number.replace(/\s/g, '').length !== 16) {
        setError('Please enter a valid 16-digit card number');
        return false;
      }
      if (!cardDetails.name || cardDetails.name.length < 3) {
        setError('Please enter cardholder name');
        return false;
      }
      if (!cardDetails.expiry || !cardDetails.expiry.match(/\d{2}\/\d{2}/)) {
        setError('Please enter valid expiry date (MM/YY)');
        return false;
      }
      if (!cardDetails.cvv || cardDetails.cvv.length !== 3) {
        setError('Please enter valid CVV');
        return false;
      }
    }
    return true;
  };

  const handlePayment = async () => {
    setError('');
    
    if (!validatePayment()) return;

    setProcessing(true);

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create order in backend
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          amount: orderData.amount,
          paymentMethod,
          orderId: orderData.orderId
        })
      });

      if (response.ok) {
        const data = await response.json();
        setPaymentSuccess(true);
        
        // Redirect to orders page after 3 seconds
        setTimeout(() => {
          router.push('/dashboard/buyer?tab=orders');
        }, 3000);
      } else {
        throw new Error('Order creation failed');
      }
    } catch (err) {
      console.error('Payment error:', err);
      setError('Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (paymentSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gray-900/50 border border-green-500/50 rounded-3xl p-8 text-center">
          <div className="mb-6">
            <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-12 h-12 text-green-400" />
            </div>
            <h1 className="text-3xl font-bold mb-2 text-green-400">Payment Successful!</h1>
            <p className="text-gray-400">Your order has been placed successfully</p>
          </div>

          <div className="bg-gray-800/50 rounded-xl p-6 mb-6">
            <div className="flex justify-between mb-3">
              <span className="text-gray-400">Order ID:</span>
              <span className="font-semibold">{orderData.orderId}</span>
            </div>
            <div className="flex justify-between mb-3">
              <span className="text-gray-400">Amount Paid:</span>
              <span className="font-semibold text-green-400">₹{orderData.amount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Items:</span>
              <span className="font-semibold">{orderData.items}</span>
            </div>
          </div>

          <p className="text-sm text-gray-400 mb-4">
            Redirecting to your orders in 3 seconds...
          </p>

          <button
            onClick={() => router.push('/dashboard/buyer?tab=orders')}
            className="w-full px-6 py-3 bg-green-600 rounded-xl font-semibold hover:bg-green-700 transition-all"
          >
            View My Orders
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={handleCancel}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Cart
          </button>
          <h1 className="text-4xl font-bold mb-2">Complete Your Payment</h1>
          <p className="text-gray-400">Secure payment powered by BharatAgro</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payment Methods & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Payment Method Selection */}
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-4">Select Payment Method</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'card'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <CreditCard className="w-8 h-8 mb-2 mx-auto" />
                  <p className="font-semibold">Card</p>
                </button>
                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <Smartphone className="w-8 h-8 mb-2 mx-auto" />
                  <p className="font-semibold">UPI</p>
                </button>
                <button
                  onClick={() => setPaymentMethod('wallet')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'wallet'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-gray-700 hover:border-gray-600'
                  }`}
                >
                  <Wallet className="w-8 h-8 mb-2 mx-auto" />
                  <p className="font-semibold">Wallet</p>
                </button>
              </div>
            </div>

            {/* Payment Details Form */}
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-4">Payment Details</h2>

              {error && (
                <div className="mb-4 p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {paymentMethod === 'card' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardDetails.number}
                      onChange={(e) => handleCardChange('number', e.target.value)}
                      placeholder="1234 5678 9012 3456"
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardDetails.name}
                      onChange={(e) => handleCardChange('name', e.target.value)}
                      placeholder="John Doe"
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        value={cardDetails.expiry}
                        onChange={(e) => handleCardChange('expiry', e.target.value)}
                        placeholder="MM/YY"
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-300 mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        value={cardDetails.cvv}
                        onChange={(e) => handleCardChange('cvv', e.target.value)}
                        placeholder="123"
                        className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    UPI ID
                  </label>
                  <input
                    type="text"
                    placeholder="yourname@upi"
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              )}

              {paymentMethod === 'wallet' && (
                <div className="space-y-4">
                  <p className="text-gray-400 text-sm">Select your preferred wallet</p>
                  <div className="grid grid-cols-2 gap-4">
                    <button className="p-4 bg-gray-800 border border-gray-700 rounded-xl hover:border-orange-500 transition-all">
                      <p className="font-semibold">Paytm</p>
                    </button>
                    <button className="p-4 bg-gray-800 border border-gray-700 rounded-xl hover:border-orange-500 transition-all">
                      <p className="font-semibold">PhonePe</p>
                    </button>
                    <button className="p-4 bg-gray-800 border border-gray-700 rounded-xl hover:border-orange-500 transition-all">
                      <p className="font-semibold">Google Pay</p>
                    </button>
                    <button className="p-4 bg-gray-800 border border-gray-700 rounded-xl hover:border-orange-500 transition-all">
                      <p className="font-semibold">Amazon Pay</p>
                    </button>
                  </div>
                </div>
              )}

              <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl flex items-start gap-3">
                <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-400 font-semibold text-sm mb-1">Secure Payment</p>
                  <p className="text-gray-400 text-xs">
                    Your payment information is encrypted and secure
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-gray-900/50 border border-gray-800 rounded-2xl p-6 sticky top-6">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-400">Items ({orderData.items})</span>
                  <span className="font-semibold">₹{orderData.amount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Delivery</span>
                  <span className="font-semibold text-green-400">Free</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Processing Fee</span>
                  <span className="font-semibold">₹0.00</span>
                </div>
                <div className="border-t border-gray-800 pt-3">
                  <div className="flex justify-between">
                    <span className="text-lg font-bold">Total</span>
                    <span className="text-2xl font-bold text-orange-400">
                      ₹{orderData.amount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handlePayment}
                  disabled={processing}
                  className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                    processing
                      ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-orange-500 to-red-500 hover:shadow-lg hover:shadow-orange-500/50'
                  }`}
                >
                  {processing ? (
                    <div className="flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <Lock className="w-5 h-5" />
                      Pay ₹{orderData.amount.toFixed(2)}
                    </div>
                  )}
                </button>

                <button
                  onClick={handleCancel}
                  disabled={processing}
                  className="w-full py-3 bg-gray-800 border border-gray-700 rounded-xl font-semibold hover:bg-gray-700 transition-all"
                >
                  Cancel Payment
                </button>
              </div>

              <div className="mt-6 text-center">
                <p className="text-xs text-gray-500">
                  By completing this purchase you agree to our{' '}
                  <a href="#" className="text-orange-400 hover:underline">
                    Terms & Conditions
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <PaymentPageContent />
    </Suspense>
  );
}
