
import React, { useState } from 'react';
import { ListingType } from '../types';

interface HeroProps {
  onSearch: (filters: { searchTerm: string; listingType: ListingType }) => void;
}

const Hero: React.FC<HeroProps> = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [listingType, setListingType] = useState<ListingType>(ListingType.BUY);

  const handleSearch = () => {
    onSearch({ searchTerm, listingType });
  };

  return (
    <div className="relative min-h-[85vh] flex items-center justify-center overflow-hidden pt-20">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-400/20 blur-[100px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-400/20 blur-[100px] rounded-full animate-pulse delay-1000"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      </div>

      <div className="relative z-10 max-w-5xl w-full px-6 text-center">
        <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-6 leading-tight">
          Find Your <span className="text-indigo-600 underline decoration-indigo-200 decoration-8 underline-offset-8">Dream Home</span> <br />With Ease
        </h1>
        <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto font-medium">
          Discover thousands of listings, verified owners, and the best deals in your favorite locations.
        </p>

        <div className="max-w-4xl mx-auto glass p-3 md:p-6 rounded-[2.5rem] shadow-2xl border border-white/60">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative group">
              <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors"></i>
              <input 
                type="text" 
                placeholder="Search by city, neighborhood, or zip..."
                className="w-full bg-white/50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-slate-800 font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>

            <div className="flex gap-2">
              <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                <button 
                  onClick={() => setListingType(ListingType.BUY)}
                  className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                    listingType === ListingType.BUY ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Buy
                </button>
                <button 
                  onClick={() => setListingType(ListingType.RENT)}
                  className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                    listingType === ListingType.RENT ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  Rent
                </button>
              </div>

              <button 
                onClick={handleSearch}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-2xl shadow-lg shadow-indigo-200 active:scale-95 transition-all flex items-center"
              >
                Search
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm text-slate-500 font-medium">
            <span className="flex items-center"><i className="fa-solid fa-circle-check text-emerald-500 mr-2"></i> Verified Listings</span>
            <span className="flex items-center"><i className="fa-solid fa-circle-check text-emerald-500 mr-2"></i> Low Commission</span>
            <span className="flex items-center"><i className="fa-solid fa-circle-check text-emerald-500 mr-2"></i> Expert Support</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
