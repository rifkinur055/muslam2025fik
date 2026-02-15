import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { Loader2, Check, X } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function AISetup() {
  const [apiKey, setApiKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasApiKey, setHasApiKey] = useState<boolean | null>(null);
  const [showSetup, setShowSetup] = useState(false);

  // Function name matches folder: /supabase/functions/server/
  const serverUrl = `https://${projectId}.supabase.co/functions/v1/make-server-0c5ffbd5`;

  useEffect(() => {
    checkApiKey();
  }, []);

  const checkApiKey = async () => {
    try {
      console.log('Checking API key at:', `${serverUrl}/check-api-key`);
      const response = await fetch(`${serverUrl}/check-api-key`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      
      console.log('Response status:', response.status);
      
      // Get raw text first to debug
      const rawText = await response.text();
      console.log('Raw response text:', rawText);
      
      // Try to parse JSON
      let data;
      try {
        data = JSON.parse(rawText);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        console.error('Raw text was:', rawText.substring(0, 200));
        throw new Error('Invalid JSON response from server');
      }
      
      console.log('Check API key response:', data);
      setHasApiKey(data.hasApiKey);
      setShowSetup(!data.hasApiKey);
    } catch (error) {
      console.error('Error checking API key:', error);
      setHasApiKey(false);
      setShowSetup(true);
    }
  };

  const saveApiKey = async () => {
    if (!apiKey.trim()) {
      toast.error('Masukkan API key terlebih dahulu');
      return;
    }

    if (!apiKey.startsWith('gsk_')) {
      toast.error('Format API key tidak valid. Harus dimulai dengan "gsk_"');
      return;
    }

    setIsLoading(true);
    try {
      console.log('Saving API key to:', `${serverUrl}/set-api-key`);
      console.log('API key length:', apiKey.length);
      console.log('API key prefix:', apiKey.substring(0, 10));
      console.log('Using publicAnonKey:', publicAnonKey?.substring(0, 20) + '...');
      
      const response = await fetch(`${serverUrl}/set-api-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({ apiKey })
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      // Get raw text first to debug
      const rawText = await response.text();
      console.log('Raw response text:', rawText);
      
      // Try to parse JSON
      let data;
      try {
        data = JSON.parse(rawText);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        console.error('Raw text was:', rawText.substring(0, 200));
        throw new Error('Invalid JSON response from server');
      }
      
      console.log('Response data:', data);

      if (!response.ok || !data.success) {
        throw new Error(data.error || data.message || 'Gagal menyimpan API key');
      }

      toast.success('API key berhasil disimpan!');
      setHasApiKey(true);
      setShowSetup(false);
      setApiKey('');
      
      // Reload page to activate AI
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (error) {
      console.error('Error saving API key:', error);
      toast.error(error instanceof Error ? error.message : 'Gagal menyimpan API key');
    } finally {
      setIsLoading(false);
    }
  };

  if (hasApiKey === null) {
    return null; // Loading state
  }

  if (!showSetup && hasApiKey) {
    return null; // API key already configured
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-2 border-yellow-600">
        <CardHeader className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white">
          <CardTitle className="flex items-center gap-2">
            🤖 Setup AI Assistant
          </CardTitle>
          <CardDescription className="text-yellow-100">
            Aktifkan fitur AI dengan memasukkan Groq API key
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Groq API Key
              </label>
              <Input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="gsk_..."
                className="border-yellow-300 focus-visible:ring-yellow-600"
                disabled={isLoading}
              />
              <p className="text-xs text-gray-500 mt-2">
                Dapatkan API key gratis di{' '}
                <a 
                  href="https://console.groq.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-yellow-600 hover:underline font-medium"
                >
                  console.groq.com
                </a>
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-xs text-gray-700">
                <strong>Catatan:</strong> API key akan disimpan dengan aman di server. 
                Anda hanya perlu memasukkannya sekali.
              </p>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={saveApiKey}
                disabled={isLoading || !apiKey.trim()}
                className="flex-1 bg-yellow-600 hover:bg-yellow-700"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Simpan & Aktifkan
                  </>
                )}
              </Button>
              {hasApiKey === false && (
                <Button
                  onClick={() => setShowSetup(false)}
                  variant="outline"
                  className="border-gray-300"
                >
                  <X className="w-4 h-4" />
                </Button>
              )}
            </div>

            <div className="text-xs text-gray-500 space-y-1">
              <p><strong>Langkah setup:</strong></p>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>Buka <span className="font-mono bg-gray-100 px-1">console.groq.com</span></li>
                <li>Daftar/login (gratis)</li>
                <li>Buat API key baru</li>
                <li>Copy & paste di sini</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}