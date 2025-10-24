// hooks/useHodUsers.ts
import { useState, useEffect } from 'react';
import { User } from '@/types/user';

export const useHodUsers = () => {
  const [hodUsers, setHodUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHodUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Fetching HOD users from API...');
      
      const response = await fetch('/api/hod-users');
      
      if (!response.ok) {
        throw new Error(`Failed to load HOD users: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.error) {
        throw new Error(data.error);
      }
      
      console.log(`Found ${data.users?.length || 0} HOD users`);
      setHodUsers(data.users || []);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to load HOD users';
      setError(errorMsg);
      console.error('Error loading HOD users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHodUsers();
  }, []);

  return {
    hodUsers,
    loading,
    error,
    refreshHodUsers: loadHodUsers,
  };
};