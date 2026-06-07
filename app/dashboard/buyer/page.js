'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../components/dashboard/DashboardLayout';
import {
  ShoppingCart,
  Heart,
  Package,
  TrendingUp,
  Search,
  Filter,
  Star,
  MapPin,
  Plus,
  Minus,
  X,
  CreditCard,
  CheckCircle,
  Truck,
  Clock
} from 'lucide-react';

export default function BuyerDashboard() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [dashboardDataLoaded, setDashboardDataLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('marketplace');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showCart, setShowCart] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const categories = ['All', 'Vegetables', 'Fruits', 'Grains', 'Dairy', 'Organic'];

  useEffect(() => {
    fetchDashboardData();
  }, []);

  async function fetchDashboardData() {
    try {
      const userRes = await fetch('/api/me', { credentials: 'include' });
      if (userRes.ok) {
        const userData = await userRes.json();
        setOrders(userData.orders || []);
      } else {
        router.push('/login');
        return;
      }

      // Fetch products
      const productsRes = await fetch('/api/products');
      if (productsRes.ok) {
        setProducts(await productsRes.json());
      }

      // Fetch cart
      const cartRes = await fetch('/api/cart');
      if (cartRes.ok) {
        setCart(await cartRes.json());
      }

      // Fetch wishlist
      const wishRes = await fetch('/api/wishlist');
      if (wishRes.ok) {
        setWishlist(await wishRes.json());
      }

      setDashboardDataLoaded(true);
    } catch (error) {
      console.error('Error fetching buyer dashboard data:', error);
    }
  }

  const addToCart = async (product) => {
    try {
      const productId = product._id || product.id;
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, quantity: 1 })
      });
      if (res.ok) {
        const data = await res.json();
        // Optimistically update
        const existingItem = cart.find(item => item.productId === productId);
        if (existingItem) {
          setCart(cart.map(item => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item));
        } else {
          setCart([...cart, data.cartItem]);
        }
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to add to cart');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      const res = await fetch(`/api/cart?id=${cartItemId}`, { method: 'DELETE' });
      if (res.ok) {
        setCart(cart.filter(item => item._id !== cartItemId));
      }
    } catch (error) {
      console.error(error);
    }
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) return;
    try {
      const res = await fetch('/api/cart', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: cartItemId, quantity: newQuantity })
      });
      if (res.ok) {
        setCart(cart.map(item => item._id === cartItemId ? { ...item, quantity: newQuantity } : item));
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update quantity');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const toggleWishlist = async (product) => {
    const productId = product._id || product.id;
    try {
      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.action === 'added') {
          setWishlist([...wishlist, product]);
        } else {
          setWishlist(wishlist.filter(item => (item._id || item.id) !== productId));
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      const amount = calculateTotal();
      const res = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          paymentMethod: 'card',
          cartItems: cart
        })
      });

      if (res.ok) {
        const data = await res.json();
        alert(`Order placed successfully! Order ID: ${data.order.id}`);
        setCart([]);
        setShowCart(false);
        // Refresh orders
        const userRes = await fetch('/api/me');
        if (userRes.ok) {
          const userData = await userRes.json();
          setOrders(userData.orders || []);
          setActiveTab('orders');
        }
      } else {
        alert('Failed to place order');
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('An error occurred during checkout');
    } finally {
      setIsProcessing(false);
    }
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + ((item.product?.price || item.price || 0) * item.quantity), 0);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (!dashboardDataLoaded) {
    return (
      <DashboardLayout userRole="buyer">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium">Loading marketplace...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="buyer">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold mb-2 text-white">Welcome back, Buyer! 👋</h1>
          <p className="text-gray-400">Discover fresh products directly from farmers.</p>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="backdrop-blur-xl bg-gradient-to-br from-orange-500/20 to-orange-600/20 border border-orange-400/30 rounded-2xl p-6 hover:scale-105 transition-all duration-300 shadow-[0_0_15px_rgba(249,115,22,0.2)]">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-orange-500/20 rounded-xl">
                <Package className="w-6 h-6 text-orange-400" />
              </div>
              <TrendingUp className="w-5 h-5 text-orange-400" />
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">{orders.length}</h3>
            <p className="text-gray-400 text-sm">Total Orders</p>
          </div>

          <div className="backdrop-blur-xl bg-gradient-to-br from-pink-500/20 to-pink-600/20 border border-pink-400/30 rounded-2xl p-6 hover:scale-105 transition-all duration-300 shadow-[0_0_15px_rgba(236,72,153,0.2)]">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-pink-500/20 rounded-xl">
                <Heart className="w-6 h-6 text-pink-400" />
              </div>
              <TrendingUp className="w-5 h-5 text-pink-400" />
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">{wishlist.length}</h3>
            <p className="text-gray-400 text-sm">Wishlist Items</p>
          </div>

          <div className="backdrop-blur-xl bg-gradient-to-br from-green-500/20 to-green-600/20 border border-green-400/30 rounded-2xl p-6 hover:scale-105 transition-all duration-300 shadow-[0_0_15px_rgba(34,197,94,0.2)]">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-500/20 rounded-xl">
                <ShoppingCart className="w-6 h-6 text-green-400" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <h3 className="text-3xl font-bold mb-1 text-white">{cart.length}</h3>
            <p className="text-gray-400 text-sm">Cart Items</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-4 border-b border-gray-800">
          {['marketplace', 'orders', 'wishlist'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-semibold capitalize transition-colors border-b-2 ${
                activeTab === tab
                  ? 'text-green-400 border-green-400'
                  : 'text-gray-400 border-transparent hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Marketplace Tab */}
        {activeTab === 'marketplace' && (
          <div>
            {/* Search and Filter */}
            <div className="mb-6 space-y-4">
              <div className="flex gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search fresh products..."
                    className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-white"
                  />
                </div>
                <button className="px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2 text-white">
                  <Filter className="w-5 h-5" />
                  Filters
                </button>
              </div>

              {/* Category Pills */}
              <div className="flex gap-2 flex-wrap">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category.toLowerCase())}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedCategory === category.toLowerCase()
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.length > 0 ? filteredProducts.map((product, idx) => {
                const productId = product._id || product.id;
                const inWishlist = wishlist.some(item => (item._id || item.id) === productId);
                return (
                <div
                  key={idx}
                  className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-green-500/50 transition-all duration-300 shadow-lg hover:shadow-[0_0_20px_rgba(34,197,94,0.3)] group relative"
                >
                  <div className="h-48 bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center relative">
                    <Package className="w-20 h-20 text-green-400 group-hover:scale-110 transition-transform" />
                    <button
                      onClick={() => toggleWishlist(product)}
                      className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
                        inWishlist
                          ? 'bg-pink-500/20 text-pink-400'
                          : 'bg-black/20 text-gray-400 hover:text-pink-400'
                      }`}
                    >
                      <Heart className="w-5 h-5" fill={inWishlist ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-xl font-bold text-white line-clamp-1">{product.name || `Product ${idx + 1}`}</h3>
                      <div className="flex items-center gap-1 bg-yellow-500/20 px-2 py-1 rounded text-sm">
                        <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                        <span className="font-bold text-yellow-400">{product.farmer?.rating?.toFixed(1) || '4.5'}</span>
                      </div>
                    </div>
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2 min-h-10">{product.description || 'Fresh from local farms'}</p>
                    
                    <div className="flex items-center gap-2 mb-4 text-sm text-gray-400">
                      <MapPin className="w-4 h-4 text-green-400" />
                      <span className="truncate">{product.farmer?.farmName || 'Local Farm'} • {product.farmer?.location || 'India'}</span>
                    </div>

                    <div className="flex items-center justify-between mb-6">
                      <span className="text-2xl font-bold text-green-400">₹{product.price || 0}<span className="text-sm font-normal text-gray-400">/kg</span></span>
                      <span className="text-sm font-medium px-3 py-1 bg-white/5 rounded-full">Stock: {product.stockQuantity || 0} kg</span>
                    </div>
                    
                    <button
                      onClick={() => addToCart(product)}
                      className="w-full px-4 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 border border-green-500/30"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              )}) : (
                <div className="col-span-full text-center py-12">
                  <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-400 mb-2">No products found</h3>
                  <p className="text-gray-500">Try adjusting your search or category filter</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {orders.length > 0 ? orders.map((order, idx) => (
              <div key={idx} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-green-500/50 transition-all duration-300 shadow-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-xl font-bold text-white mb-1">Order #{order.id || idx + 1}</h3>
                    <p className="text-gray-400">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-bold w-max ${
                    order.status === 'delivered' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                    order.status === 'shipping' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                    order.status === 'processing' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30' :
                    'bg-gray-800 text-gray-400 border border-gray-700'
                  }`}>
                    {order.status === 'delivered' && <CheckCircle className="w-4 h-4 mr-2" />}
                    {order.status === 'shipping' && <Truck className="w-4 h-4 mr-2" />}
                    {order.status === 'processing' && <Clock className="w-4 h-4 mr-2" />}
                    <span className="capitalize">{order.status || 'Pending'}</span>
                  </span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-t border-b border-white/10 mb-6">
                  <div>
                    <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Total Amount</p>
                    <p className="text-2xl font-bold text-green-400">₹{order.totalAmount || 0}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Items</p>
                    <p className="text-xl font-bold text-white">{order.items?.length || 0} items</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm uppercase tracking-wider mb-2">Delivery Status</p>
                    <p className="text-xl font-bold text-white capitalize">{order.status || 'Pending'}</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <button className="px-6 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors font-medium border border-green-500/30">
                    Track Order
                  </button>
                  <button className="px-6 py-2 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors font-medium border border-white/10">
                    View Details
                  </button>
                </div>
              </div>
            )) : (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">No orders yet</h3>
                <p className="text-gray-500 mb-6">Start shopping to see your orders here</p>
                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="px-6 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-semibold hover:shadow-[0_0_15px_rgba(34,197,94,0.5)] transition-all"
                >
                  Browse Products
                </button>
              </div>
            )}
          </div>
        )}

        {/* Wishlist Tab */}
        {activeTab === 'wishlist' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.length > 0 ? wishlist.map((product, idx) => (
              <div key={idx} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:border-pink-500/50 transition-all duration-300 shadow-lg group">
                <div className="h-48 bg-gradient-to-br from-pink-500/20 to-rose-500/20 flex items-center justify-center relative">
                  <Package className="w-20 h-20 text-pink-400 group-hover:scale-110 transition-transform" />
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="absolute top-4 right-4 p-2 bg-pink-500/20 text-pink-400 rounded-full hover:bg-pink-500/40 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-white mb-2 line-clamp-1">{product.name}</h3>
                  <p className="text-gray-400 text-sm mb-4 line-clamp-2 min-h-10">{product.description}</p>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-2xl font-bold text-green-400">₹{product.price}<span className="text-sm font-normal text-gray-400">/kg</span></span>
                  </div>
                  <button
                    onClick={() => addToCart(product)}
                    className="w-full px-4 py-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-xl font-medium transition-colors flex items-center justify-center gap-2 border border-green-500/30"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Add to Cart
                  </button>
                </div>
              </div>
            )) : (
              <div className="col-span-full text-center py-12">
                <Heart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-400 mb-2">Your wishlist is empty</h3>
                <p className="text-gray-500 mb-6">Start adding products you love</p>
                <button
                  onClick={() => setActiveTab('marketplace')}
                  className="px-6 py-2 bg-gradient-to-r from-pink-500 to-rose-600 text-white rounded-lg font-semibold hover:shadow-[0_0_15px_rgba(236,72,153,0.5)] transition-all"
                >
                  Explore Products
                </button>
              </div>
            )}
          </div>
        )}

        {/* Cart Floating Button */}
        {cart.length > 0 && (
          <button
            onClick={() => setShowCart(true)}
            className="fixed bottom-6 right-6 px-6 py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-full shadow-[0_0_20px_rgba(34,197,94,0.4)] hover:shadow-[0_0_30px_rgba(34,197,94,0.6)] hover:scale-105 transition-all flex items-center gap-3 z-40"
          >
            <ShoppingCart className="w-6 h-6" />
            <span className="font-bold">{cart.length} items • ₹{calculateTotal()}</span>
          </button>
        )}
      </div>

      {/* Shopping Cart Sidebar */}
      {showCart && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 transition-opacity" onClick={() => setShowCart(false)}>
          <div
            className="absolute right-0 top-0 h-full w-full max-w-md bg-gray-900 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col border-l border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 flex items-center justify-between border-b border-white/10 shrink-0">
              <h2 className="text-2xl font-bold text-white">Shopping Cart</h2>
              <button
                onClick={() => setShowCart(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingCart className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-400">Your cart is empty</p>
                </div>
              ) : cart.map((item) => (
                <div key={item._id} className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4 flex gap-4 relative group">
                  <div className="w-20 h-20 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Package className="w-10 h-10 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-white mb-1 line-clamp-1">{item.product?.name || item.name}</h3>
                    <p className="text-green-400 font-bold mb-2">₹{item.product?.price || item.price}<span className="font-normal text-gray-400">/kg</span></p>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="p-1 bg-white/5 rounded hover:bg-white/10 transition-colors text-white"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-bold text-white w-8 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-1 bg-white/5 rounded hover:bg-white/10 transition-colors text-white"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item._id)}
                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t border-white/10 bg-gray-900 shrink-0">
                <div className="backdrop-blur-xl bg-white/5 rounded-xl p-6 mb-6 border border-white/10">
                  <div className="flex justify-between text-gray-400 mb-3">
                    <span>Subtotal</span>
                    <span className="font-semibold text-white">₹{calculateTotal()}</span>
                  </div>
                  <div className="flex justify-between text-gray-400 mb-4">
                    <span>Delivery</span>
                    <span className="font-semibold text-green-400">Free</span>
                  </div>
                  <div className="pt-4 border-t border-white/10 flex justify-between items-center">
                    <span className="font-bold text-white text-lg">Total</span>
                    <span className="text-3xl font-bold text-green-400">₹{calculateTotal()}</span>
                  </div>
                </div>

                <button 
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full py-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl font-bold text-lg hover:shadow-[0_0_20px_rgba(34,197,94,0.4)] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isProcessing ? 'Processing...' : (
                    <>
                      <CreditCard className="w-6 h-6" />
                      Checkout Securely
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
