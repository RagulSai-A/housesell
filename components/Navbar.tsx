
import React from 'react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User;
  onNavigate: (view: string) => void;
  activeView: string;
}

const Navbar: React.FC<NavbarProps> = ({ currentUser, onNavigate, activeView }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 px-4 py-4 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between pointer-events-auto glass border border-white/40 rounded-3xl px-6 py-3 shadow-xl">
        <div 
          className="flex items-center space-x-2 cursor-pointer"
          onClick={() => onNavigate('home')}
        >
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <i className="fa-solid fa-house-chimney text-white text-xl"></i>
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">LuxeEstate</span>
        </div>

        <div className="hidden md:flex items-center space-x-8">
          {[
            { id: 'home', label: 'Home' },
            { id: 'buy', label: 'Buy' },
            { id: 'rent', label: 'Rent' },
            { id: 'list', label: 'List Property' }
          ].map((nav) => (
            <button
              key={nav.id}
              onClick={() => onNavigate(nav.id)}
              className={`text-sm font-semibold transition-all hover:text-indigo-600 ${
                activeView === nav.id ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-600'
              }`}
            >
              {nav.label}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-4">
          <button 
            onClick={() => onNavigate('admin')}
            className="p-2 text-slate-500 hover:text-indigo-600 transition-colors"
          >
            <i className="fa-solid fa-chart-line text-lg"></i>
          </button>
          <div 
            className="flex items-center space-x-3 cursor-pointer p-1 pl-3 bg-slate-100 rounded-full hover:bg-slate-200 transition-colors"
            onClick={() => onNavigate('profile')}
          >
            <span className="hidden sm:inline text-sm font-medium text-slate-700">{currentUser.name}</span>
            <img 
              src={currentUser.avatar} 
              alt="Avatar" 
              className="w-8 h-8 rounded-full border-2 border-white shadow-sm"
            />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
