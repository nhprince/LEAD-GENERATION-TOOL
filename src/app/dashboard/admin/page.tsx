'use client';

import { useState, useEffect } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { Database } from '@/types/supabase';
import { Profile } from '@/types/profile';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import UserForm from '@/components/admin/user-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function AdminPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [costPerSearch, setCostPerSearch] = useState(1);
  const supabase = createSupabaseBrowserClient();
  const { toast } = useToast();

  const fetchProfiles = async () => {
    const { data, error } = await supabase.from('profiles').select('*');
    if (error) {
      toast({ title: 'Error fetching profiles', description: error.message, variant: 'destructive' });
    } else {
      setProfiles(data as unknown as Profile[]);
    }
    setIsLoading(false);
  };

  const fetchSettings = async () => {
    const { data, error } = await supabase.from('settings').select('cost_per_search').single();
    if (data) {
        setCostPerSearch(data.cost_per_search);
    }
  };


  useEffect(() => {
    fetchProfiles();
    fetchSettings();
  }, []);

  const handleSaveUser = async (user: Partial<Profile>) => {
    const isNewUser = !user.id;
    const url = isNewUser ? '/api/admin/users' : `/api/admin/users/${user.id}`;
    const method = isNewUser ? 'POST' : 'PUT';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });

    const data = await response.json();

    if (!response.ok) {
      toast({ title: 'Error saving user', description: data.error, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: `User ${isNewUser ? 'created' : 'updated'} successfully.` });
      setIsDialogOpen(false);
      fetchProfiles();
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) {
      return;
    }

    const response = await fetch(`/api/admin/users/${userId}`, {
      method: 'DELETE',
    });

    const data = await response.json();

    if (!response.ok) {
      toast({ title: 'Error deleting user', description: data.error, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'User deleted successfully.' });
      fetchProfiles();
    }
  };

  const handleSaveSettings = async () => {
    const { error } = await supabase.from('settings').update({ cost_per_search: costPerSearch }).eq('id', 1);
    if (error) {
        toast({ title: 'Error saving settings', description: error.message, variant: 'destructive' });
    } else {
        toast({ title: 'Success', description: 'Settings saved successfully.' });
    }
  };


  if (isLoading) {
    return <p>Loading users...</p>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Admin Panel</h1>
      </div>

      <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Settings</h2>
          <div className="flex items-center space-x-4">
            <Label htmlFor="cost">Cost Per Search</Label>
            <Input id="cost" type="number" value={costPerSearch} onChange={(e) => setCostPerSearch(Number(e.target.value))} className="w-24" />
            <Button onClick={handleSaveSettings}>Save Settings</Button>
          </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">User Management</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedUser(null)}>Add New User</Button>
          </DialogTrigger>
          <UserForm user={selectedUser} onSave={handleSaveUser} />
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>,
            <TableHead>Credits Remaining</TableHead>
            <TableHead>Access Granted</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profiles.map((profile) => (
            <TableRow key={profile.id}>
              <TableCell>{profile.email}</TableCell>
              <TableCell>{profile.role}</TableCell>
              <TableCell>{profile.credits_remaining}</TableCell>
              <TableCell>{profile.access_granted ? 'Yes' : 'No'}</TableCell>
              <TableCell>
                <Dialog open={isDialogOpen && selectedUser?.id === profile.id} onOpenChange={(open) => !open && setSelectedUser(null)}>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="mr-2" onClick={() => setSelectedUser(profile)}>Edit</Button>
                    </DialogTrigger>
                    <UserForm user={selectedUser} onSave={handleSaveUser} />
                </Dialog>
                <Button variant="destructive" size="sm" onClick={() => handleDeleteUser(profile.id)}>Delete</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
