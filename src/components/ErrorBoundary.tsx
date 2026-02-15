import React, { Component, ReactNode } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { AlertCircle, Database, Trash2 } from 'lucide-react';
import { safeLocalStorage } from '../utils/localStorage';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  storageInfo?: { used: number; available: number; percentage: number };
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    const storageInfo = safeLocalStorage.getUsageInfo();
    return { hasError: true, error, storageInfo };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    // Check if it's a quota error
    if (error.message?.includes('quota') || error.message?.includes('QuotaExceeded')) {
      console.error('localStorage quota exceeded!');
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
          <Card className="max-w-lg w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertCircle className="h-6 w-6" />
                Terjadi Kesalahan
              </CardTitle>
              <CardDescription>
                Aplikasi mengalami kesalahan yang tidak terduga
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">
                Mohon maaf atas ketidaknyamanannya. 
                {this.state.error?.message?.includes('quota') || this.state.error?.message?.includes('QuotaExceeded') 
                  ? ' Penyimpanan lokal browser Anda penuh. Silakan bersihkan data untuk melanjutkan.'
                  : ' Silakan coba muat ulang halaman.'}
              </p>
              
              {this.state.storageInfo && this.state.storageInfo.percentage > 80 && (
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Database className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-amber-900">Penyimpanan Hampir Penuh</p>
                      <p className="text-xs text-amber-700 mt-1">
                        Penggunaan: {(this.state.storageInfo.used / 1024 / 1024).toFixed(2)} MB 
                        ({this.state.storageInfo.percentage.toFixed(1)}%)
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {this.state.error && (
                <div className="bg-gray-100 p-3 rounded-lg">
                  <p className="text-xs font-mono text-gray-700 break-all">
                    {this.state.error.toString()}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Button 
                  onClick={() => {
                    safeLocalStorage.clearOldData();
                    window.location.reload();
                  }}
                  className="w-full bg-yellow-600 hover:bg-yellow-700"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Bersihkan Data & Muat Ulang
                </Button>
                <Button 
                  onClick={() => window.location.reload()}
                  variant="outline"
                  className="w-full"
                >
                  Coba Muat Ulang Saja
                </Button>
                <Button 
                  onClick={() => {
                    safeLocalStorage.clearAll();
                    window.location.reload();
                  }}
                  variant="destructive"
                  className="w-full"
                >
                  Reset Total (Hapus Semua Data)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
