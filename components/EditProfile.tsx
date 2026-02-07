
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { supabase } from '../lib/supabase';

interface EditProfileProps {
  user: User;
  onClose: () => void;
  onUpdate: (updatedUser: Partial<User>) => void;
}

const EditProfile: React.FC<EditProfileProps> = ({ user, onClose, onUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<User>>({
    name: user.name,
    avatar: user.avatar,
    phone: user.phone || '',
    address: user.address || '',
    gender: user.gender || 'Prefer not to say',
    primaryGoal: user.primaryGoal || 'Buying',
    preferredLocation: user.preferredLocation || '',
    interestedIn: user.interestedIn || 'House'
  });
  
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', msg: string } | null>(null);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      if (newPassword) {
        const { error: pwdError } = await supabase.auth.updateUser({ password: newPassword });
        if (pwdError) throw pwdError;
      }
      
      onUpdate(formData);
      
      setStatus({ type: 'success', msg: 'Profile updated successfully!' });
      setTimeout(onClose, 1500);
    } catch (err: any) {
      setStatus({ type: 'error', msg: err.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl my-8 animate-in fade-in zoom-in duration-300 border border-white/20">
        <div className="bg-indigo-600 px-8 py-6 flex justify-between items-center text-white">
          <div>
            <h2 className="text-2xl font-bold">Edit Profile</h2>
            <p className="text-indigo-100 text-sm">Keep your information up to date</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {status && (
            <div className={`p-4 rounded-xl text-sm font-medium border flex items-center ${
              status.type === 'success' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-red-50 text-red-600 border-red-100'
            }`}>
              <i className={`fa-solid ${status.type === 'success' ? 'fa-check-circle' : 'fa-circle-exclamation'} mr-2`}></i>
              {status.msg}
            </div>
          )}

          <div className="flex flex-col items-center mb-6">
            <div className="relative group">
              <img 
                src={formData.avatar} 
                className="w-24 h-24 rounded-3xl object-cover ring-4 ring-slate-100 group-hover:opacity-75 transition-opacity"
              />
              <button 
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-3xl text-white"
              >
                <i className="fa-solid fa-camera text-xl"></i>
              </button>
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef} 
                accept="image/*"
                onChange={handleAvatarUpload}
              />
            </div>
            <p className="text-xs font-bold text-slate-400 mt-3 uppercase tracking-widest">Change Profile Photo</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Basic Information</h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={formData.phone}
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={formData.gender}
                  onChange={e => setFormData({...formData, gender: e.target.value as any})}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Security & Address</h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Change Password</label>
                <input
                  type="password"
                  placeholder="Leave blank to keep current"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Current Address</label>
                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none h-[104px]"
                  placeholder="City, State, Country"
                  value={formData.address}
                  onChange={e => setFormData({...formData, address: e.target.value})}
                ></textarea>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-4">Personalization Questions</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">What is your primary goal?</label>
                <select
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={formData.primaryGoal}
                  onChange={e => setFormData({...formData, primaryGoal: e.target.value})}
                >
                  <option value="Buying">Buying a home</option>
                  <option value="Renting">Renting a home</option>
                  <option value="Investing">Real Estate Investment</option>
                  <option value="Selling">Selling my property</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Location?</label>
                <input
                  type="text"
                  placeholder="e.g. California, Coastal Areas"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  value={formData.preferredLocation}
                  onChange={e => setFormData({...formData, preferredLocation: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl font-bold text-slate-500 hover:bg-slate-100 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-10 py-3 rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center min-w-[160px]"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfile;
