'use client';

import { useState } from 'react';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Profile } from '@/types/profile';

interface UserFormProps {
  user?: Profile | null;
  onSave: (user: Partial<Profile>) => void;
}

export default function UserForm({ user, onSave }: UserFormProps) {
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(user?.role || 'User');
  const [credits, setCredits] = useState(user?.credits_remaining || 0);
  const [accessGranted, setAccessGranted] = useState(user?.access_granted || false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({ title: 'Email is required', variant: 'destructive' });
      return;
    }
    onSave({
      id: user?.id,
      email,
      password: password || undefined,
      role: role as 'Admin' | 'User',
      credits_remaining: Number(credits),
      access_granted: accessGranted,
    });
  };

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{user ? 'Edit User' : 'Add New User'}</DialogTitle>
      </DialogHeader>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!!user} />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={user ? 'Leave blank to keep current password' : ''} />
        </div>
        <div>
          <Label htmlFor="role">Role</Label>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger>
              <SelectValue placeholder="Select a role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="User">User</SelectItem>
              <SelectItem value="Admin">Admin</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="credits">Credits Remaining</Label>
          <Input id="credits" type="number" value={credits} onChange={(e) => setCredits(Number(e.target.value))} />
        </div>
        <div className="flex items-center space-x-2">
          <Checkbox id="access" checked={accessGranted} onCheckedChange={(checked) => setAccessGranted(!!checked)} />
          <Label htmlFor="access">Access Granted</Label>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="submit">Save</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
