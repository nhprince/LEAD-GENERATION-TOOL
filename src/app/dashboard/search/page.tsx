'use client';

import { useState } from 'react';
import SearchForm from '@/components/search-form';
import ResultsTable from '@/components/results-table';
import { Lead } from '@/types/lead'; // I will create this type definition

export default function SearchPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (searchParams: { keyword: string; location: string; limit: number }) => {
    setIsLoading(true);
    setError(null);
    setLeads([]);

    try {
      const response = await fetch('/api/generate-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(searchParams),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setLeads(data.leads);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Generate Leads</h1>
      <SearchForm onSearch={handleSearch} isLoading={isLoading} />
      {error && <p className="text-red-500 mt-4">{error}</p>}
      <ResultsTable leads={leads} isLoading={isLoading} />
    </div>
  );
}
