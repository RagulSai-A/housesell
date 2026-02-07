
import React from 'react';
import { Property } from '../types';

interface AdminPanelProps {
  properties: Property[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ properties, onApprove, onReject }) => {
  const stats = {
    total: properties.length,
    pending: properties.filter(p => p.status === 'pending').length,
    approved: properties.filter(p => p.status === 'approved').length,
    totalValue: properties.reduce((acc, p) => acc + p.price, 0)
  };

  return (
    <div className="max-w-7xl mx-auto p-6 pt-28">
      <h1 className="text-3xl font-black text-slate-900 mb-8">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        {[
          { label: 'Total Listings', val: stats.total, icon: 'fa-house', color: 'indigo' },
          { label: 'Pending Approval', val: stats.pending, icon: 'fa-clock', color: 'amber' },
          { label: 'Live Properties', val: stats.approved, icon: 'fa-check-circle', color: 'emerald' },
          { label: 'Market Value', val: `$${(stats.totalValue / 1000000).toFixed(1)}M`, icon: 'fa-coins', color: 'blue' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <div className={`w-12 h-12 rounded-2xl bg-${stat.color}-50 flex items-center justify-center text-${stat.color}-600 mb-4`}>
              <i className={`fa-solid ${stat.icon} text-xl`}></i>
            </div>
            <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">{stat.label}</p>
            <h3 className="text-3xl font-bold text-slate-900">{stat.val}</h3>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Manage Property Requests</h2>
          <div className="flex space-x-2">
            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">Recent First</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">Property</th>
                <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">Owner</th>
                <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">Price</th>
                <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase">Status</th>
                <th className="px-6 py-4 text-xs font-black text-slate-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {properties.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <img src={p.images[0]} className="w-12 h-12 rounded-xl object-cover" />
                      <div>
                        <p className="font-bold text-slate-800">{p.title}</p>
                        <p className="text-xs text-slate-500">{p.location}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{p.ownerId}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">${p.price.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                      p.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                      p.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    {p.status === 'pending' && (
                      <>
                        <button 
                          onClick={() => onApprove(p.id)}
                          className="px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-xs font-bold hover:bg-emerald-600"
                        >
                          Approve
                        </button>
                        <button 
                          onClick={() => onReject(p.id)}
                          className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {p.status !== 'pending' && (
                       <button className="text-slate-400 hover:text-slate-600 p-2"><i className="fa-solid fa-ellipsis-vertical"></i></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
