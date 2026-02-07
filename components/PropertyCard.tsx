
import React from 'react';
import { Property, ListingType } from '../types';

interface PropertyCardProps {
  property: Property;
  onClick: (id: string) => void;
  isLiked?: boolean;
  onLike: (e: React.MouseEvent, id: string) => void;
}

const PropertyCard: React.FC<PropertyCardProps> = ({ property, onClick, isLiked, onLike }) => {
  return (
    <div 
      onClick={() => onClick(property.id)}
      className="property-card-3d bg-white rounded-3xl overflow-hidden shadow-lg cursor-pointer group flex flex-col h-full border border-slate-100"
    >
      <div className="relative h-64 overflow-hidden">
        <img 
          src={property.images[0]} 
          alt={property.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        <div className="absolute top-4 left-4">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
            property.listingType === ListingType.BUY ? 'bg-indigo-600 text-white' : 'bg-emerald-500 text-white'
          }`}>
            For {property.listingType}
          </span>
        </div>
        <button 
          onClick={(e) => onLike(e, property.id)}
          className={`absolute top-4 right-4 p-2 rounded-full glass transition-colors duration-300 ${
            isLiked ? 'text-red-500' : 'text-slate-400 hover:text-red-500'
          }`}
        >
          <i className={`fa-${isLiked ? 'solid' : 'regular'} fa-heart text-xl`}></i>
        </button>
      </div>

      <div className="p-6 flex-grow flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
            {property.title}
          </h3>
        </div>
        
        <p className="text-slate-500 text-sm mb-4 flex items-center">
          <i className="fa-solid fa-location-dot mr-2"></i> {property.location}
        </p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="flex flex-col items-center p-2 bg-slate-50 rounded-xl">
            <i className="fa-solid fa-bed text-indigo-500 mb-1"></i>
            <span className="text-xs font-medium text-slate-700">{property.bedrooms} Beds</span>
          </div>
          <div className="flex flex-col items-center p-2 bg-slate-50 rounded-xl">
            <i className="fa-solid fa-bath text-indigo-500 mb-1"></i>
            <span className="text-xs font-medium text-slate-700">{property.bathrooms} Baths</span>
          </div>
          <div className="flex flex-col items-center p-2 bg-slate-50 rounded-xl">
            <i className="fa-solid fa-ruler-combined text-indigo-500 mb-1"></i>
            <span className="text-xs font-medium text-slate-700">{property.area} sqft</span>
          </div>
        </div>

        <div className="mt-auto flex justify-between items-center pt-4 border-t border-slate-100">
          <p className="text-2xl font-bold text-slate-900">
            ${property.price.toLocaleString()}
            {property.listingType === ListingType.RENT && <span className="text-sm font-normal text-slate-500">/mo</span>}
          </p>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-medium text-slate-500">Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
