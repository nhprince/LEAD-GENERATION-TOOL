export interface Lead {
  business_name: string;
  website: string;
  phone: string;
  address: string;
  rating: number;
  reviews_count: number;
  email: string | null;
  status: 'New' | 'Saved';
}
