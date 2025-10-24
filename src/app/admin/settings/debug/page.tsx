// components/admin/DebugInfo.tsx
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DebugInfo() {
  const [debugData, setDebugData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const testApi = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/users');
      const data = await response.json();
      setDebugData(data);
    } catch (error) {
      console.error('Debug error:', error);
      setDebugData({ error: 'Failed to fetch data' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Debug Information</CardTitle>
        <CardDescription>
          Check if the API is working correctly
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={testApi} disabled={loading}>
          {loading ? 'Testing...' : 'Test API Connection'}
        </Button>
        
        {debugData && (
          <div className="mt-4">
            <h3 className="font-semibold mb-2">API Response:</h3>
            <div className="bg-gray-100 p-4 rounded-md max-h-60 overflow-y-auto">
              <pre className="text-xs">{JSON.stringify(debugData, null, 2)}</pre>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}