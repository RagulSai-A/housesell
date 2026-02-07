
export enum PropertyType {
  HOUSE = 'House',
  APARTMENT = 'Apartment',
  CONDO = 'Condo',
  VILLA = 'Villa'
}

export enum ListingType {
  BUY = 'Buy',
  RENT = 'Rent'
}

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  listingType: ListingType;
  price: number;
  location: string;
  bedrooms: number;
  bathrooms: number;
  area: number;
  description: string;
  images: string[];
  ownerId: string;
  status: 'pending' | 'approved' | 'rejected';
  coordinates: { lat: number; lng: number };
  amenities: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  likedProperties: string[];
  isAdmin: boolean;
  phone?: string;
  address?: string;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  primaryGoal?: string;
  preferredLocation?: string;
  interestedIn?: string;
}
