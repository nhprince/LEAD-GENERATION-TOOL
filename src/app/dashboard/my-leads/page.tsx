'use client';

import { useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Database } from '@/types/supabase';
import { Lead } from '@/types/lead';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export default function MyLeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createSupabaseBrowserClient();

  useEffect(() => {
    const fetchLeads = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
          setIsLoading(false);
          return;
      }

      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .eq('user_id', session.user.id);

      if (error) {
        console.error('Error fetching leads:', error);
      } else {
        setLeads(data as unknown as Lead[]);
      }
      setIsLoading(false);
    };

    fetchLeads();
  }, [supabase]);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Saved Leads</h1>
      {isLoading ? (
        <p>Loading...</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Business Name</TableHead>
              <TableHead>Website</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Email</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead, index) => (
              <TableRow key={index}>
                <TableCell>{lead.business_name}</TableCell>
                <TableCell>
                  <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                    {lead.website}
                  </a>
                </TableCell>
                <TableCell>{lead.phone}</TableCell>
                <TableCell>{lead.address}</TableCell>
                <TableCell>{lead.email}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
