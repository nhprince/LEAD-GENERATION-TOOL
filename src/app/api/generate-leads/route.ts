import { createSupabaseServerClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { getJson } from 'serpapi';
import { Database } from '@/types/supabase';

// Mock enrichment function
const enrichLead = (domain: string | null | undefined): string | null => {
  if (!domain) {
    return null;
  }
  // Remove 'www.' prefix and get the core domain
  const coreDomain = domain.replace(/^(?:https?:\/\/)?(?:www\.)?/i, '').split('/')[0];
  return `info@${coreDomain}`;
};

export async function POST(request: Request) {
  const { keyword, location, limit } = await request.json();
  const supabase = createSupabaseServerClient();

  // 1. Get user session and profile data
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('credits_remaining, role')
    .eq('id', session.user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json({ error: 'Profile not found.' }, { status: 404 });
  }

  // 2. Check user credits
  const { data: settings } = await supabase.from('settings').select('cost_per_search').single();
  const costPerSearch = settings?.cost_per_search || 1;
  const searchCost = limit > 50 ? costPerSearch * 2 : costPerSearch;

  if (profile.credits_remaining < searchCost) {
    return NextResponse.json({ error: 'Insufficient credits. Please contact an administrator.' }, { status: 402 });
  }

  try {
    // 3. Fetch data from SerpApi
    const response = await getJson({
      engine: 'google_local',
      q: keyword,
      location: location,
      api_key: process.env.SERPAPI_API_KEY,
      num: limit,
    });

    const leads = response.local_results.map((result: any) => ({
      business_name: result.title,
      website: result.website,
      phone: result.phone,
      address: result.address,
      rating: result.rating,
      reviews_count: result.reviews,
      email: enrichLead(result.website), // Enrich with placeholder email
      status: 'New',
    }));

    // 4. Deduct credits and update profile
    const newCredits = profile.credits_remaining - searchCost;
    await supabase
      .from('profiles')
      .update({ credits_remaining: newCredits })
      .eq('id', session.user.id);

    // 5. Record search history
    await supabase.from('search_history').insert({
        user_id: session.user.id,
        search_query: keyword,
        location: location,
    });

    return NextResponse.json({ leads });
  } catch (error: any) {
    console.error('SerpApi Error:', error.message);
    // Handle specific SerpApi errors, e.g., rate limits
    if (error.message.includes('rate limit')) {
        return NextResponse.json({ error: 'API rate limit reached. Please try again later.' }, { status: 429 });
    }
    return NextResponse.json({ error: 'Failed to fetch leads from external source.' }, { status: 500 });
  }
}
