'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface SearchFormProps {
  onSearch: (params: { keyword: string; location: string; limit: number }) => void;
  isLoading: boolean;
}

export default function SearchForm({ onSearch, isLoading }: SearchFormProps) {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [limit, setLimit] = useState(10);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword || !location) {
        toast({
            title: "Missing fields",
            description: "Please fill out both keyword and location.",
            variant: "destructive",
        })
      return;
    }
    onSearch({ keyword, location, limit: Number(limit) });
    toast({
        title: "Search Started",
        description: "Fetching your leads...",
    })
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div className="md:col-span-2">
        <label htmlFor="keyword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Keyword/Niche</label>
        <Input
          id="keyword"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="e.g., Real Estate Agents"
          disabled={isLoading}
        />
      </div>
      <div>
        <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Location</label>
        <Input
          id="location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="e.g., Austin, TX"
          disabled={isLoading}
        />
      </div>
      <div className="flex items-end">
        <div className="w-24">
            <label htmlFor="limit" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Limit</label>
            <Input
              id="limit"
              type="number"
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              min="1"
              max="100"
              disabled={isLoading}
            />
        </div>
        <Button type="submit" className="ml-4 flex-1" disabled={isLoading}>
          {isLoading ? 'Searching...' : 'Search'}
        </Button>
      </div>
    </form>
  );
}
