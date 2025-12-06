import { createSupabaseServerClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Home, Search, List, Settings, UserCircle, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeProvider } from '@/components/theme-provider';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect('/');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single();

  const isAdmin = profile?.role === 'Admin';

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <div className="flex min-h-screen">
        <aside className="w-64 bg-gray-100 dark:bg-gray-900 p-4 border-r border-gray-200 dark:border-gray-800 flex flex-col justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-8">LeadGen</h1>
            <nav className="space-y-2">
              <Link href="/dashboard/search" className="flex items-center p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                <Search className="mr-3" />
                Search
              </Link>
              <Link href="/dashboard/my-leads" className="flex items-center p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                <List className="mr-3" />
                My Leads
              </Link>
              <Link href="/dashboard/history" className="flex items-center p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                <Home className="mr-3" />
                History
              </Link>
              {isAdmin && (
                <Link href="/dashboard/admin" className="flex items-center p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                  <UserCircle className="mr-3" />
                  Admin
                </Link>
              )}
              <Link href="/dashboard/settings" className="flex items-center p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700">
                <Settings className="mr-3" />
                Settings
              </Link>
            </nav>
          </div>
          <form action="/auth/sign-out" method="post">
            <Button variant="ghost" className="w-full justify-start">
              <LogOut className="mr-3" />
              Logout
            </Button>
          </form>
        </aside>
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </ThemeProvider>
  );
}
