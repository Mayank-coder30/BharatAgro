'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '../../../components/dashboard/DashboardLayout';
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  Eye,
  ChevronRight,
  User,
  MapPin,
  Phone,
  Calendar,
  DollarSign
} from 'lucide-react';

export default function FarmerOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/me', { credentials: 'include' });
      if (res.ok) {
        const userData = await res.json();
        setOrders(userData.orders || []);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdating(true);
    try {
      const res = await fetch('/api/orders/update-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ orderId, status: newStatus })
      });

      if (res.ok) {
        // Update local state
        setOrders(orders.map(order => 
          order.id === orderId ? { ...order, status: newStatus } : order
        ));
        
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
      } else {
        alert('Failed to update order status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating order status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5" />;
      case 'confirmed':
      case 'processing':
        return <Package className="w-5 h-5" />;
      case 'dispatched':
      case 'shipped':
        return <Truck className="w-5 h-5" />;
      case 'delivered':
        return <CheckCircle className="w-5 h-5" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'confirmed':
      case 'processing':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'dispatched':
      case 'shipped':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'delivered':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'cancelled':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getNextStatuses = (currentStatus) => {
    const statusFlow = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['processing', 'cancelled'],
      'processing': ['dispatched', 'cancelled'],
      'dispatched': ['shipped'],
      'shipped': ['delivered'],
      'delivered': [],
      'cancelled': []
    };
    return statusFlow[currentStatus] || [];
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  const orderStats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing' || o.status === 'confirmed').length,
    shipped: orders.filter(o => o.status === 'shipped' || o.status === 'dispatched').length,
    delivered: orders.filter(o => o.status === 'delivered').length
  };

  if (loading) {
    return (
      <DashboardLayout userRole="farmer">
        <div className="flex items-center justify-center h-64">
          <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="farmer">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold mb-2">Order Management</h1>
          <p className="text-gray-400 text-lg">Manage and track all your orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
            <p className="text-gray-400 text-sm mb-2">Total Orders</p>
            <p className="text-3xl font-bold">{orderStats.total}</p>
          </div>
          <div className="backdrop-blur-xl bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-6">
            <p className="text-yellow-400 text-sm mb-2">Pending</p>
            <p className="text-3xl font-bold text-yellow-400">{orderStats.pending}</p>
          </div>
          <div className="backdrop-blur-xl bg-blue-500/10 border border-blue-500/30 rounded-2xl p-6">
            <p className="text-blue-400 text-sm mb-2">Processing</p>
            <p className="text-3xl font-bold text-blue-400">{orderStats.processing}</p>
          </div>
          <div className="backdrop-blur-xl bg-purple-500/10 border border-purple-500/30 rounded-2xl p-6">
            <p className="text-purple-400 text-sm mb-2">Shipped</p>
            <p className="text-3xl font-bold text-purple-400">{orderStats.shipped}</p>
          </div>
          <div className="backdrop-blur-xl bg-green-500/10 border border-green-500/30 rounded-2xl p-6">
            <p className="text-green-400 text-sm mb-2">Delivered</p>
            <p className="text-3xl font-bold text-green-400">{orderStats.delivered}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-3 flex-wrap">
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-5 py-3 rounded-xl font-semibold transition-all capitalize ${
                filter === status
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg'
                  : 'backdrop-blur-xl bg-white/5 border border-white/10 text-gray-400 hover:bg-white/10'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length > 0 ? filteredOrders.map((order) => (
            <div
              key={order.id}
              className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-green-500/50 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">Order #{order.id}</h3>
                    <p className="text-gray-400 text-sm flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <span className={`px-4 py-2 rounded-full font-semibold border capitalize ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="text-gray-400 text-sm">Amount</p>
                    <p className="text-lg font-bold">₹{order.totalAmount || 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-gray-400 text-sm">Items</p>
                    <p className="text-lg font-bold">{order.items?.length || 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <User className="w-5 h-5 text-orange-400" />
                  <div>
                    <p className="text-gray-400 text-sm">Customer</p>
                    <p className="text-lg font-bold">Buyer #{order.buyerId}</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 flex-wrap">
                {getNextStatuses(order.status).map((nextStatus) => (
                  <button
                    key={nextStatus}
                    onClick={() => updateOrderStatus(order.id, nextStatus)}
                    disabled={updating}
                    className={`px-4 py-2 rounded-xl font-semibold transition-all capitalize ${
                      nextStatus === 'cancelled'
                        ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30'
                        : 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30'
                    } ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {updating ? 'Updating...' : `Mark as ${nextStatus}`}
                  </button>
                ))}
                <button
                  onClick={() => setSelectedOrder(order)}
                  className="px-4 py-2 backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl font-semibold hover:bg-white/10 transition-all flex items-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </button>
              </div>
            </div>
          )) : (
            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-12 text-center">
              <Package className="w-16 h-16 text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-400 mb-2">No orders found</h3>
              <p className="text-gray-500">No orders match the selected filter</p>
            </div>
          )}
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="max-w-2xl w-full backdrop-blur-xl bg-gray-900/95 border border-white/10 rounded-3xl p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Order Details</h2>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-2 hover:bg-white/10 rounded-xl transition-all"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Order ID</p>
                  <p className="text-lg font-bold">#{selectedOrder.id}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full font-semibold border text-sm capitalize ${getStatusColor(selectedOrder.status)}`}>
                    {selectedOrder.status}
                  </span>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Order Date</p>
                  <p className="text-lg font-bold">{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Total Amount</p>
                  <p className="text-lg font-bold text-green-400">₹{selectedOrder.totalAmount}</p>
                </div>
              </div>

              <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="font-bold mb-4">Customer Information</h3>
                <div className="space-y-2">
                  <p className="text-gray-400">Buyer ID: #{selectedOrder.buyerId}</p>
                  <p className="text-gray-400">Payment Method: {selectedOrder.paymentMethod || 'Card'}</p>
                  <p className="text-gray-400">Payment Status: {selectedOrder.paymentStatus || 'Completed'}</p>
                </div>
              </div>

              <div className="flex gap-3">
                {getNextStatuses(selectedOrder.status).map((nextStatus) => (
                  <button
                    key={nextStatus}
                    onClick={() => {
                      updateOrderStatus(selectedOrder.id, nextStatus);
                      setSelectedOrder(null);
                    }}
                    className={`flex-1 px-4 py-3 rounded-xl font-bold transition-all capitalize ${
                      nextStatus === 'cancelled'
                        ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                        : 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                    }`}
                  >
                    Mark as {nextStatus}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
