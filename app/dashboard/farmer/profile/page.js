'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '../../../components/dashboard/DashboardLayout';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Save,
  X,
  Camera,
  Building,
  Award,
  TrendingUp,
  Package
} from 'lucide-react';

export default function FarmerProfile() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [farmerData, setFarmerData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    farmName: ''
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const res = await fetch('/api/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setFormData({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          location: data.location || '',
          farmName: data.farmer?.farmName || ''
        });
        setFarmerData(data.farmer);
      } else {
        router.push('/login');
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/user/update', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        const updatedData = await res.json();
        setUser(updatedData);
        setIsEditing(false);
        // Simple success state, using native alert for simplicity as requested
        alert('Profile updated successfully!');
      } else {
        alert('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      location: user?.location || '',
      farmName: user?.farmer?.farmName || ''
    });
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <DashboardLayout userRole="farmer">
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-500 font-medium">Loading profile...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userRole="farmer">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">My Profile</h1>
          <p className="text-gray-400">Manage your farm details and public presence.</p>
        </div>

        <div className="backdrop-blur-xl bg-gray-900 border border-white/10 rounded-2xl p-6 shadow-xl">
          <form onSubmit={handleSave} className="space-y-6">
            {/* Header Image & Avatar */}
            <div className="relative h-48 rounded-xl overflow-hidden bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
              <Camera className="w-12 h-12 text-green-400/50" />
            </div>
            
            <div className="relative -mt-16 mb-6 px-6">
              <div className="w-32 h-32 bg-gray-900 rounded-full border-4 border-gray-900 flex items-center justify-center relative shadow-xl">
                <User className="w-16 h-16 text-gray-600" />
                <button type="button" className="absolute bottom-0 right-0 p-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors shadow-lg">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Personal Information */}
            <div className="px-6 space-y-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                <User className="w-5 h-5 text-green-500" />
                Personal Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-300">Farmer Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-300">Email Address</label>
                  <input
                    type="email"
                    disabled
                    value={formData.email}
                    className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-gray-400 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-300">Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                  />
                </div>

                <div className="col-span-full space-y-1">
                  <label className="text-sm font-medium text-gray-300">Farm Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-12 pr-4 py-3 text-white focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Farm Information */}
            <div className="px-6 space-y-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-2 border-b border-white/10 pb-3">
                <Building className="w-5 h-5 text-green-500" />
                Farm Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Farm Type</label>
                  <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-900 font-medium">Organic Farming</div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Farm Size</label>
                  <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-900 font-medium">5 Acres</div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Primary Crops</label>
                  <div className="px-4 py-2 bg-gray-50 border border-gray-100 rounded-lg text-sm text-gray-900 font-medium">Wheat, Rice, Vegetables</div>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2 border-b border-gray-100 pb-3">
                <TrendingUp className="w-5 h-5 text-gray-400" />
                Performance Statistics
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-100 rounded-xl p-5 flex flex-col items-center justify-center text-center">
                  <Package className="w-8 h-8 text-green-600 mb-2" />
                  <div className="text-2xl font-bold text-gray-900 mb-1">24</div>
                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide">Products Listed</div>
                </div>

                <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex flex-col items-center justify-center text-center">
                  <TrendingUp className="w-8 h-8 text-blue-600 mb-2" />
                  <div className="text-2xl font-bold text-gray-900 mb-1">156</div>
                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide">Orders Completed</div>
                </div>

                <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-5 flex flex-col items-center justify-center text-center">
                  <Award className="w-8 h-8 text-yellow-600 mb-2" />
                  <div className="text-2xl font-bold text-gray-900 mb-1">4.8</div>
                  <div className="text-xs font-medium text-gray-600 uppercase tracking-wide">Average Rating</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
