import { createSupabaseServerClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { Database } from '@/types/supabase';
import { Lead } from '@/types/lead';

export async function POST(request: Request) {
  const { leads } = await request.json();
  const supabase = createSupabaseServerClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const leadsToInsert = leads.map((lead: Lead) => ({
    user_id: session.user.id,
    business_name: lead.business_name,
    website: lead.website,
    phone: lead.phone,
    address: lead.address,
    email: lead.email,
    rating: lead.rating,
    reviews_count: lead.reviews_count,
    status: 'Saved',
  }));

  const { error } = await supabase.from('leads').insert(leadsToInsert);

  if (error) {
    console.error('Error saving leads:', error);
    return NextResponse.json({ error: 'Failed to save leads.' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Leads saved successfully.' });
}
