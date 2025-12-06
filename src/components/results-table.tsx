'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Lead } from '@/types/lead';

interface ResultsTableProps {
  leads: Lead[];
  isLoading: boolean;
}

export default function ResultsTable({ leads, isLoading }: ResultsTableProps) {
  const [selectedLeads, setSelectedLeads] = useState<Lead[]>([]);
  const { toast } = useToast();

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedLeads(leads);
    } else {
      setSelectedLeads([]);
    }
  };

  const handleSelectRow = (lead: Lead, checked: boolean) => {
    if (checked) {
      setSelectedLeads((prev) => [...prev, lead]);
    } else {
      setSelectedLeads((prev) => prev.filter((l) => l.business_name !== lead.business_name));
    }
  };

  const handleSaveToCRM = async () => {
    if (selectedLeads.length === 0) {
      toast({ title: 'No leads selected', description: 'Please select at least one lead to save.', variant: 'destructive' });
      return;
    }

    try {
      const response = await fetch('/api/save-leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leads: selectedLeads }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save leads.');
      }

      toast({ title: 'Success', description: `${selectedLeads.length} leads saved to CRM.` });
      setSelectedLeads([]);
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }
  };

  const handleExportCSV = () => {
    if (selectedLeads.length === 0) {
        toast({ title: 'No leads selected', description: 'Please select at least one lead to export.', variant: 'destructive' });
        return;
    }

    const headers = ['Business Name', 'Website', 'Phone', 'Address', 'Email', 'Status'];
    const csvContent = [
        headers.join(','),
        ...selectedLeads.map(lead => [
            `"${lead.business_name.replace(/"/g, '""')}"`,
            lead.website,
            lead.phone,
            `"${lead.address.replace(/"/g, '""')}"`,
            lead.email,
            lead.status,
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.href) {
        URL.revokeObjectURL(link.href);
    }
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'leads.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({ title: 'Success', description: 'CSV file has been exported.' });
  };


  if (isLoading) {
    return <p className="text-center mt-8">Loading...</p>;
  }

  if (leads.length === 0 && !isLoading) {
    return <p className="text-center mt-8">No leads found. Try a different search.</p>;
  }

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Results</h2>
        <div className="space-x-2">
            <Button onClick={handleSaveToCRM}>Save to CRM</Button>
            <Button onClick={handleExportCSV} variant="outline">Export CSV</Button>
        </div>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]">
              <Checkbox onCheckedChange={handleSelectAll} />
            </TableHead>
            <TableHead>Business Name</TableHead>
            <TableHead>Website</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Address</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead, index) => (
            <TableRow key={index}>
              <TableCell>
                <Checkbox
                  checked={selectedLeads.some((l) => l.business_name === lead.business_name)}
                  onCheckedChange={(checked) => handleSelectRow(lead, !!checked)}
                />
              </TableCell>
              <TableCell>{lead.business_name}</TableCell>
              <TableCell>
                <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                  {lead.website}
                </a>
              </TableCell>
              <TableCell>{lead.phone}</TableCell>
              <TableCell>{lead.address}</TableCell>
              <TableCell>{lead.email}</TableCell>
              <TableCell>{lead.status}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
