export interface Profile {
  id: string;
  email: string;
  role: 'Admin' | 'User';
  credits_remaining: number;
  access_granted: boolean;
  created_at: string;
}
