
import React, { useState, useRef } from 'react';
import { PropertyType, ListingType, Property } from '../types';

interface ListingFormProps {
  onClose: () => void;
  onSubmit: (property: Partial<Property>) => void;
}

const ListingForm: React.FC<ListingFormProps> = ({ onClose, onSubmit }) => {
  const [step, setStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState<Partial<Property>>({
    title: '',
    type: PropertyType.HOUSE,
    listingType: ListingType.BUY,
    price: 0,
    location: '',
    bedrooms: 1,
    bathrooms: 1,
    area: 0,
    description: '',
    images: [],
    amenities: []
  });

  const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  // Fix: Explicitly typed 'file' as 'File' to resolve the 'unknown' type error when passing it to readAsDataURL
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          setFormData(prev => ({
            ...prev,
            images: [...(prev.images || []), base64String]
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setFormData({
      ...formData,
      images: (formData.images || []).filter((_, i) => i !== index)
    });
  };

  const generateRandomImage = () => {
    const randomId = Math.floor(Math.random() * 1000);
    const url = `https://picsum.photos/id/${randomId}/800/600`;
    setFormData({
      ...formData,
      images: [...(formData.images || []), url]
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.images || formData.images.length === 0) {
      alert("Please add at least one image of the property.");
      return;
    }
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300 my-8">
        <div className="bg-indigo-600 px-8 py-6 flex justify-between items-center text-white">
          <div>
            <h2 className="text-2xl font-bold">List Your Property</h2>
            <p className="text-indigo-100 text-sm">Step {step} of 4</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <i className="fa-solid fa-xmark text-xl"></i>
          </button>
        </div>

        <div className="px-8 pt-2">
          <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
            <div 
              className="bg-indigo-600 h-full transition-all duration-500"
              style={{ width: `${(step / 4) * 100}%` }}
            ></div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-8">
          {step === 1 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800">Basic Information</h3>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Property Title</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="e.g. Modern Minimalist Condo"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Property Type</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={formData.type}
                    onChange={e => setFormData({...formData, type: e.target.value as PropertyType})}
                  >
                    {Object.values(PropertyType).map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Listing Type</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={formData.listingType}
                    onChange={e => setFormData({...formData, listingType: e.target.value as ListingType})}
                  >
                    <option value={ListingType.BUY}>For Sale</option>
                    <option value={ListingType.RENT}>For Rent</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800">Location & Price</h3>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Location</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  placeholder="Full Address or Area"
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    {formData.listingType === ListingType.BUY ? 'Sale Price ($)' : 'Monthly Rent ($)'}
                  </label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: Number(e.target.value)})}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Area (sqft)</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={formData.area}
                    onChange={e => setFormData({...formData, area: Number(e.target.value)})}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800">Final Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Bedrooms</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={formData.bedrooms}
                    onChange={e => setFormData({...formData, bedrooms: Number(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Bathrooms</label>
                  <input 
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    value={formData.bathrooms}
                    onChange={e => setFormData({...formData, bathrooms: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
                <textarea 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none min-h-[100px]"
                  placeholder="Tell us about the property..."
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                ></textarea>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800">Property Images</h3>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="bg-slate-50 p-10 rounded-2xl border-2 border-dashed border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors"
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-indigo-600 text-2xl mb-4 shadow-sm">
                    <i className="fa-solid fa-cloud-arrow-up"></i>
                  </div>
                  <h4 className="font-bold text-slate-800 mb-1">Upload House Photos</h4>
                  <p className="text-slate-500 text-xs mb-4">Click to browse local files or drag and drop</p>
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                  
                  <button 
                    type="button"
                    onClick={(e) => { e.stopPropagation(); generateRandomImage(); }}
                    className="text-indigo-600 font-bold text-xs hover:underline flex items-center"
                  >
                    <i className="fa-solid fa-wand-magic-sparkles mr-2"></i> Or Generate Placeholders
                  </button>
                </div>
              </div>

              {formData.images && formData.images.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden border border-slate-200">
                      <img src={img} className="w-full h-full object-cover" alt={`Property ${idx}`} />
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeImage(idx); }}
                        className="absolute top-1 right-1 bg-red-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <i className="fa-solid fa-xmark"></i>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between items-center mt-10">
            {step > 1 ? (
              <button 
                type="button"
                onClick={prevStep}
                className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-all"
              >
                Back
              </button>
            ) : (
              <div></div>
            )}

            {step < 4 ? (
              <button 
                type="button"
                onClick={nextStep}
                className="bg-indigo-600 text-white px-10 py-3 rounded-xl font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all"
              >
                Next
              </button>
            ) : (
              <button 
                type="submit"
                className="bg-emerald-500 text-white px-10 py-3 rounded-xl font-bold shadow-lg shadow-emerald-100 hover:bg-emerald-600 transition-all"
              >
                List Now
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default ListingForm;
