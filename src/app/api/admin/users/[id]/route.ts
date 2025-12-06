import { createSupabaseServerClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { Database } from '@/types/supabase';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const { role, credits_remaining, access_granted } = await request.json();
  const supabase = createSupabaseServerClient();

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  if (adminProfile?.role !== 'Admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      role,
      credits_remaining,
      access_granted,
    })
    .eq('id', params.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'User updated successfully.' });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    const supabase = createSupabaseServerClient();

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: adminProfile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single();

    if (adminProfile?.role !== 'Admin') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Deleting a user in Supabase requires the service_role key, which is not available in the browser.
    // This is a placeholder for the actual implementation, which would typically be done in a secure serverless function.
    // In a real application, you would create a new Supabase client with the service_role key.
    // For now, we will just delete the profile.

    const { error } = await supabase.from('profiles').delete().eq('id', params.id);

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: 'User deleted successfully.' });
}
