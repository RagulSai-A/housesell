
import React, { useState, useEffect, useMemo } from 'react';
import { MOCK_PROPERTIES } from './constants';
import { Property, User, ListingType, PropertyType } from './types';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import PropertyCard from './components/PropertyCard';
import ListingForm from './components/ListingForm';
import AdminPanel from './components/AdminPanel';
import Auth from './components/Auth';
import EditProfile from './components/EditProfile';
import { getAIPropertyRecommendations } from './services/geminiService';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [view, setView] = useState('home');
  const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES);
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showListingForm, setShowListingForm] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [searchFilters, setSearchFilters] = useState<{ searchTerm?: string; listingType?: ListingType }>({});
  const [aiRecommendations, setAiRecommendations] = useState<Property[]>([]);
  const [activeProfileTab, setActiveProfileTab] = useState<'listings' | 'wishlist'>('listings');

  // Listen for auth changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        setCurrentUser({
          id: session.user.id,
          name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          avatar: session.user.user_metadata?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`,
          likedProperties: [],
          isAdmin: session.user.email === 'admin@demo.com',
          phone: session.user.user_metadata?.phone || '',
          address: session.user.user_metadata?.address || '',
          gender: session.user.user_metadata?.gender || 'Prefer not to say',
          primaryGoal: session.user.user_metadata?.primaryGoal || 'Buying',
          preferredLocation: session.user.user_metadata?.preferredLocation || '',
          interestedIn: session.user.user_metadata?.interestedIn || 'House'
        });
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        setCurrentUser({
          id: session.user.id,
          name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
          email: session.user.email || '',
          avatar: session.user.user_metadata?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.id}`,
          likedProperties: [],
          isAdmin: session.user.email === 'admin@demo.com',
          phone: session.user.user_metadata?.phone || '',
          address: session.user.user_metadata?.address || '',
          gender: session.user.user_metadata?.gender || 'Prefer not to say',
          primaryGoal: session.user.user_metadata?.primaryGoal || 'Buying',
          preferredLocation: session.user.user_metadata?.preferredLocation || '',
          interestedIn: session.user.user_metadata?.interestedIn || 'House'
        });
      } else {
        setCurrentUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch properties from Supabase on mount
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.error("Error fetching properties from Supabase:", error);
        } else if (data && data.length > 0) {
          setProperties(data as Property[]);
        }
      } catch (err) {
        console.error("Supabase connection error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProperties();
  }, []);

  // Fetch AI Recommendations
  useEffect(() => {
    if (properties.length > 0 && currentUser) {
      const fetchAI = async () => {
        const recIds = await getAIPropertyRecommendations(currentUser, properties);
        const recs = properties.filter(p => recIds.includes(p.id));
        setAiRecommendations(recs);
      };
      fetchAI();
    }
  }, [properties, currentUser]);

  const filteredProperties = useMemo(() => {
    // Only show approved properties in the public marketplace
    let list = properties.filter(p => p.status === 'approved');
    
    // Partial search term matching for Name (Title) or Location
    if (searchFilters.searchTerm) {
      const term = searchFilters.searchTerm.toLowerCase();
      list = list.filter(p => 
        p.title.toLowerCase().includes(term) || 
        p.location.toLowerCase().includes(term)
      );
    }
    
    // Categorize by the current page/view (Buy vs Rent)
    if (view === 'buy') {
      list = list.filter(p => p.listingType === ListingType.BUY);
    } else if (view === 'rent') {
      list = list.filter(p => p.listingType === ListingType.RENT);
    }

    return list;
  }, [properties, view, searchFilters]);

  const handleLike = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!currentUser) return;
    setCurrentUser(prev => prev ? ({
      ...prev,
      likedProperties: prev.likedProperties.includes(id) 
        ? prev.likedProperties.filter(pid => pid !== id) 
        : [...prev.likedProperties, id]
    }) : null);
  };

  const handleAddProperty = async (propertyData: Partial<Property>) => {
    if (!currentUser) return;
    
    // Default to 'approved' for immediate visibility in the marketplace sections
    const newProperty: Omit<Property, 'id'> = {
      ...propertyData,
      ownerId: currentUser.id,
      status: 'approved', 
      coordinates: propertyData.coordinates || { lat: 34 + (Math.random() - 0.5), lng: -118 + (Math.random() - 0.5) },
      images: propertyData.images && propertyData.images.length > 0 ? propertyData.images : ['https://picsum.photos/800/600'],
      amenities: propertyData.amenities || []
    } as Omit<Property, 'id'>;
    
    try {
      const { data, error } = await supabase
        .from('properties')
        .insert([newProperty])
        .select();

      if (error) {
        console.error("Supabase insert error:", error);
        // Local fallback if Supabase table isn't ready
        const localProp = { ...newProperty, id: Math.random().toString(36).substr(2, 9) } as Property;
        setProperties([localProp, ...properties]);
      } else if (data) {
        setProperties([data[0] as Property, ...properties]);
      }
    } catch (err) {
      console.error("Error adding property:", err);
    }

    setShowListingForm(false);
    
    // Redirect user to the correct section (Buy or Rent) where their property is now listed
    const nextView = propertyData.listingType === ListingType.RENT ? 'rent' : 'buy';
    setView(nextView);
    setSearchFilters({}); // Clear search so they can see their new property instantly
    
    alert(`Property live! Your house is now visible in the ${propertyData.listingType} section.`);
  };

  const handleUpdateProfile = async (updatedData: Partial<User>) => {
    if (!currentUser) return;
    try {
      const { error } = await supabase.auth.updateUser({
        data: {
          full_name: updatedData.name,
          avatar: updatedData.avatar,
          phone: updatedData.phone,
          address: updatedData.address,
          gender: updatedData.gender,
          primaryGoal: updatedData.primaryGoal,
          preferredLocation: updatedData.preferredLocation,
          interestedIn: updatedData.interestedIn
        }
      });
      if (error) throw error;
      setCurrentUser(prev => prev ? ({ ...prev, ...updatedData }) : null);
    } catch (err) {
      console.error("Error updating profile:", err);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await supabase.from('properties').update({ status: 'approved' }).eq('id', id);
      setProperties(prev => prev.map(p => p.id === id ? { ...p, status: 'approved' } : p));
    } catch (err) { console.error(err); }
  };

  const handleReject = async (id: string) => {
    try {
      await supabase.from('properties').update({ status: 'rejected' }).eq('id', id);
      setProperties(prev => prev.map(p => p.id === id ? { ...p, status: 'rejected' } : p));
    } catch (err) { console.error(err); }
  };

  const handleHeroSearch = (filters: { searchTerm: string; listingType: ListingType }) => {
    setSearchFilters(filters);
    // Switch to the results page immediately
    setView(filters.listingType === ListingType.RENT ? 'rent' : 'buy');
  };

  if (!session) return <Auth onSuccess={() => {}} />;
  if (!currentUser) return null;

  const renderHome = () => (
    <div className="space-y-24 pb-24">
      <Hero onSearch={handleHeroSearch} />
      
      {isLoading && (
        <div className="flex justify-center items-center py-20">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {!isLoading && aiRecommendations.length > 0 && (
        <section className="max-w-7xl mx-auto px-6">
          <div className="flex items-center space-x-4 mb-8">
            <div className="bg-indigo-600 p-3 rounded-2xl text-white">
              <i className="fa-solid fa-sparkles"></i>
            </div>
            <div>
              <h2 className="text-3xl font-black text-slate-900">Recommended for You</h2>
              <p className="text-slate-500 font-medium">Smart AI matches based on your profile</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {aiRecommendations.map(p => (
              <PropertyCard 
                key={p.id} 
                property={p} 
                isLiked={currentUser.likedProperties.includes(p.id)}
                onLike={handleLike}
                onClick={() => {}} 
              />
            ))}
          </div>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-4xl font-black text-slate-900 mb-2">Featured Properties</h2>
            <p className="text-slate-500 text-lg font-medium">Explore top listings around the world.</p>
          </div>
          <button 
            onClick={() => setView('buy')}
            className="text-indigo-600 font-bold hover:underline flex items-center"
          >
            See more <i className="fa-solid fa-arrow-right ml-2"></i>
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.filter(p => p.status === 'approved').slice(0, 3).map(p => (
            <PropertyCard 
              key={p.id} 
              property={p} 
              isLiked={currentUser.likedProperties.includes(p.id)}
              onLike={handleLike}
              onClick={() => {}} 
            />
          ))}
        </div>
      </section>

      <section className="bg-slate-900 text-white py-24 px-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-10">
          <img src="https://picsum.photos/id/1029/1200/800" className="w-full h-full object-cover grayscale" />
        </div>
        <div className="max-w-7xl mx-auto relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <span className="bg-indigo-600 px-4 py-1 rounded-full text-xs font-black uppercase tracking-widest mb-6 inline-block">Next-Gen Viewing</span>
            <h2 className="text-5xl font-black mb-8 leading-tight">Virtual tours coming <span className="text-indigo-400">very soon.</span></h2>
            <p className="text-slate-400 text-xl mb-10 leading-relaxed">
              We are working on bringing full 360° immersive walkthroughs to every listing. Walk through your next home without leaving yours.
            </p>
            <div className="flex space-x-6">
              <div className="flex flex-col"><span className="text-3xl font-bold">500+</span><span className="text-slate-500 text-sm">Houses Daily</span></div>
              <div className="w-px h-12 bg-slate-800"></div>
              <div className="flex flex-col"><span className="text-3xl font-bold">100%</span><span className="text-slate-500 text-sm">Verified</span></div>
            </div>
          </div>
          <div className="aspect-video bg-slate-800 rounded-[2.5rem] border border-slate-700 overflow-hidden relative shadow-2xl flex items-center justify-center">
             <i className="fa-solid fa-vr-cardboard text-6xl text-slate-700"></i>
             <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent"></div>
             <p className="absolute bottom-8 text-center text-sm font-bold uppercase tracking-widest text-slate-400">Beta Testing Virtual Walkthroughs</p>
          </div>
        </div>
      </section>
    </div>
  );

  const renderGrid = (title: string, subtitle: string) => (
    <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
        <div>
          <h1 className="text-5xl font-black text-slate-900 mb-3">{title}</h1>
          <p className="text-slate-500 text-lg font-medium">
            {searchFilters.searchTerm ? `Search results for "${searchFilters.searchTerm}"` : subtitle}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white border border-slate-200 px-6 py-2 rounded-2xl text-sm font-bold flex items-center space-x-2">
            <i className="fa-solid fa-sliders"></i><span>Filter</span>
          </button>
        </div>
      </div>

      {filteredProperties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProperties.map(p => (
            <PropertyCard 
              key={p.id} 
              property={p} 
              isLiked={currentUser.likedProperties.includes(p.id)}
              onLike={handleLike}
              onClick={() => {}} 
            />
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 rounded-[3rem] p-20 text-center border-2 border-dashed border-slate-200">
           <i className="fa-solid fa-magnifying-glass text-4xl text-slate-300 mb-6"></i>
           <h3 className="text-2xl font-bold text-slate-800 mb-2">No matches found</h3>
           <p className="text-slate-500">Try searching for a different location or house name.</p>
           <button onClick={() => setSearchFilters({})} className="mt-8 text-indigo-600 font-bold hover:underline">Clear search</button>
        </div>
      )}
    </div>
  );

  const renderProfile = () => {
    const myProps = properties.filter(p => p.ownerId === currentUser.id);
    const likedProps = properties.filter(p => currentUser.likedProperties.includes(p.id));
    const activeProps = activeProfileTab === 'listings' ? myProps : likedProps;

    return (
      <div className="max-w-7xl mx-auto px-6 pt-32 pb-24">
        <div className="grid lg:grid-cols-[350px_1fr] gap-12">
          <aside>
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 text-center sticky top-32">
              <div className="relative inline-block mb-6">
                <img src={currentUser.avatar} className="w-32 h-32 rounded-[2.5rem] object-cover ring-8 ring-slate-50 shadow-lg" />
                <button onClick={() => setShowEditProfile(true)} className="absolute -bottom-2 -right-2 bg-indigo-600 text-white p-3 rounded-2xl border-4 border-white"><i className="fa-solid fa-camera"></i></button>
              </div>
              <h2 className="text-2xl font-black text-slate-900">{currentUser.name}</h2>
              <p className="text-slate-500 mb-8">{currentUser.email}</p>
              <div className="space-y-3">
                <button onClick={() => setShowEditProfile(true)} className="w-full flex items-center space-x-4 p-4 rounded-2xl bg-slate-50 text-indigo-600 font-bold border border-indigo-100 hover:bg-indigo-50"><i className="fa-solid fa-user-gear"></i><span>Settings</span></button>
                <button onClick={() => setShowListingForm(true)} className="w-full flex items-center space-x-4 p-4 rounded-2xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700"><i className="fa-solid fa-plus-circle"></i><span>List House</span></button>
                <button onClick={() => supabase.auth.signOut()} className="w-full flex items-center space-x-4 p-4 rounded-2xl bg-red-50 text-red-600 font-bold border border-red-100"><i className="fa-solid fa-sign-out"></i><span>Sign Out</span></button>
              </div>
            </div>
          </aside>
          <main>
             <div className="flex space-x-8 border-b border-slate-200 mb-10">
               <button 
                 onClick={() => setActiveProfileTab('listings')}
                 className={`pb-4 text-lg font-bold border-b-4 transition-all ${activeProfileTab === 'listings' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
               >
                 My Listings ({myProps.length})
               </button>
               <button 
                 onClick={() => setActiveProfileTab('wishlist')}
                 className={`pb-4 text-lg font-bold border-b-4 transition-all ${activeProfileTab === 'wishlist' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
               >
                 Wishlist ({likedProps.length})
               </button>
             </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {activeProps.length > 0 ? activeProps.map(p => (
                 <PropertyCard 
                   key={p.id} 
                   property={p} 
                   isLiked={currentUser.likedProperties.includes(p.id)} 
                   onLike={handleLike} 
                   onClick={() => {}} 
                 />
               )) : (
                 <div className="col-span-full py-16 text-center bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                    <p className="text-slate-500 font-bold">
                      {activeProfileTab === 'listings' 
                        ? "You haven't listed any houses yet." 
                        : "Your wishlist is empty. Start liking houses to see them here!"}
                    </p>
                 </div>
               )}
             </div>
          </main>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      <Navbar currentUser={currentUser} onNavigate={(v) => { setView(v); setSearchFilters({}); }} activeView={view} />
      
      {view === 'home' && renderHome()}
      {view === 'buy' && renderGrid('Buy a Home', 'Find your perfect permanent residence.')}
      {view === 'rent' && renderGrid('Rent a Home', 'Discover comfortable long-term stays.')}
      {view === 'list' && (
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-24 text-center">
           <h1 className="text-5xl font-black text-slate-900 mb-6">Start Listing</h1>
           <p className="text-slate-500 text-xl max-w-2xl mx-auto mb-12">Fill in your property details and reach thousands of verified buyers and renters.</p>
           <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
             <div onClick={() => setShowListingForm(true)} className="bg-white p-12 rounded-[3rem] border-2 border-slate-100 hover:border-indigo-600 cursor-pointer shadow-sm hover:shadow-2xl transition-all group">
               <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center text-indigo-600 text-4xl mb-6 mx-auto group-hover:bg-indigo-600 group-hover:text-white transition-colors"><i className="fa-solid fa-house-circle-check"></i></div>
               <h3 className="text-2xl font-bold mb-4">Sell Property</h3>
               <p className="text-slate-500">Listed in the Buy section for maximum buyer exposure.</p>
             </div>
             <div onClick={() => setShowListingForm(true)} className="bg-white p-12 rounded-[3rem] border-2 border-slate-100 hover:border-emerald-500 cursor-pointer shadow-sm hover:shadow-2xl transition-all group">
               <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center text-emerald-500 text-4xl mb-6 mx-auto group-hover:bg-emerald-500 group-hover:text-white transition-colors"><i className="fa-solid fa-key"></i></div>
               <h3 className="text-2xl font-bold mb-4">Rent Out</h3>
               <p className="text-slate-500">Listed in the Rent section for prospective tenants.</p>
             </div>
           </div>
        </div>
      )}
      {view === 'profile' && renderProfile()}
      {view === 'admin' && currentUser?.isAdmin && <AdminPanel properties={properties} onApprove={handleApprove} onReject={handleReject} />}

      {showListingForm && <ListingForm onClose={() => setShowListingForm(false)} onSubmit={handleAddProperty} />}
      {showEditProfile && <EditProfile user={currentUser} onClose={() => setShowEditProfile(false)} onUpdate={handleUpdateProfile} />}

      <footer className="bg-white border-t border-slate-100 py-12 text-center text-slate-400 text-sm">
        <p>© 2024 LuxeEstate. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
