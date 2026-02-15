import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { MapPin, Users, TrendingUp } from 'lucide-react';
import { Badge } from './ui/badge';

interface VisitorRecord {
  id: number;
  name: string;
  domicile: string;
  numberOfPeople: number;
  visitDate: string;
  visitTime: string;
  timestamp: string;
}

interface DomicileChartProps {
  visitors: VisitorRecord[];
}

export function DomicileChart({ visitors }: DomicileChartProps) {
  // Process data untuk chart
  const getDomicileData = () => {
    const domicileCount: Record<string, { count: number; people: number }> = {};
    
    visitors.forEach(visitor => {
      const domicile = visitor.domicile || 'Tidak Diketahui';
      if (!domicileCount[domicile]) {
        domicileCount[domicile] = { count: 0, people: 0 };
      }
      domicileCount[domicile].count += 1;
      domicileCount[domicile].people += visitor.numberOfPeople || 1;
    });

    // Convert to array and sort by people count
    return Object.entries(domicileCount)
      .map(([name, data]) => ({
        name,
        kunjungan: data.count,
        jumlahOrang: data.people,
      }))
      .sort((a, b) => b.jumlahOrang - a.jumlahOrang);
  };

  const allDomicileData = getDomicileData();
  const topDomiciles = allDomicileData.slice(0, 10); // Top 10 untuk bar chart
  const top5Domiciles = allDomicileData.slice(0, 5); // Top 5 untuk pie chart

  // Colors for charts
  const COLORS = ['#EAB308', '#F59E0B', '#FB923C', '#FBBF24', '#FCD34D', '#FDE68A', '#FEF3C7', '#FFFBEB'];
  const PIE_COLORS = ['#EAB308', '#F59E0B', '#FB923C', '#D97706', '#B45309'];

  // Custom tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-yellow-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900 mb-1">{payload[0].payload.name}</p>
          <p className="text-sm text-gray-600">
            {payload[0].value} kunjungan
          </p>
          <p className="text-sm text-gray-600">
            {payload[1]?.value || payload[0].payload.jumlahOrang} total orang
          </p>
        </div>
      );
    }
    return null;
  };

  // Calculate statistics
  const totalVisitors = visitors.length;
  const totalPeople = visitors.reduce((sum, v) => sum + (v.numberOfPeople || 1), 0);
  const uniqueDomiciles = allDomicileData.length;
  const topDomicile = allDomicileData[0];

  if (visitors.length === 0) {
    return (
      <Card className="border-yellow-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-yellow-600" />
            Grafik Pengunjung dari Domisili
          </CardTitle>
          <CardDescription>
            Visualisasi data pengunjung berdasarkan asal daerah
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-12 text-gray-500">
            <Users className="h-16 w-16 mb-4 text-gray-400" />
            <p className="text-lg">Belum ada data pengunjung</p>
            <p className="text-sm mt-2">Grafik akan muncul setelah pengunjung mulai mendaftar</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-yellow-200 bg-gradient-to-br from-yellow-50 to-amber-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500 rounded-lg">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Domisili Unik</p>
                <p className="text-xl font-bold text-gray-900">{uniqueDomiciles}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500 rounded-lg">
                <Users className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Total Kunjungan</p>
                <p className="text-xl font-bold text-gray-900">{totalVisitors}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500 rounded-lg">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Total Pengunjung</p>
                <p className="text-xl font-bold text-gray-900">{totalPeople}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {topDomicile && (
          <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
            <CardContent className="p-4">
              <div>
                <p className="text-xs text-gray-600 mb-1">Domisili Teratas</p>
                <p className="text-sm font-bold text-gray-900 truncate">{topDomicile.name}</p>
                <p className="text-xs text-gray-500">{topDomicile.jumlahOrang} orang</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart - Top 10 Domiciles */}
        <Card className="border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-yellow-600" />
              Top 10 Domisili Pengunjung
            </CardTitle>
            <CardDescription>
              Jumlah kunjungan dan total pengunjung per domisili
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={topDomiciles} margin={{ top: 20, right: 30, left: 20, bottom: 100 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  angle={-45} 
                  textAnchor="end" 
                  height={120}
                  tick={{ fontSize: 12 }}
                  stroke="#666"
                />
                <YAxis stroke="#666" tick={{ fontSize: 12 }} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="kunjungan" fill="#EAB308" name="Jumlah Kunjungan" radius={[8, 8, 0, 0]} />
                <Bar dataKey="jumlahOrang" fill="#F59E0B" name="Total Orang" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart - Top 5 Domiciles */}
        <Card className="border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-yellow-600" />
              Distribusi Top 5 Domisili
            </CardTitle>
            <CardDescription>
              Persentase pengunjung berdasarkan domisili teratas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <PieChart>
                <Pie
                  data={top5Domiciles}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="jumlahOrang"
                >
                  {top5Domiciles.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Legend */}
            <div className="mt-6 space-y-2">
              {top5Domiciles.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded"
                      style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                    />
                    <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-xs">
                      {item.kunjungan} kunjungan
                    </Badge>
                    <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                      {item.jumlahOrang} orang
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed List - All Domiciles */}
      {allDomicileData.length > 5 && (
        <Card className="border-yellow-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-yellow-600" />
              Semua Domisili Pengunjung ({allDomicileData.length})
            </CardTitle>
            <CardDescription>
              Daftar lengkap domisili pengunjung museum
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {allDomicileData.map((item, index) => (
                <div 
                  key={item.name} 
                  className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-yellow-50 rounded-lg border border-gray-200 hover:border-yellow-300 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-yellow-700">{index + 1}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">
                        {item.kunjungan} kunjungan • {item.jumlahOrang} orang
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs flex-shrink-0">
                    {((item.jumlahOrang / totalPeople) * 100).toFixed(1)}%
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
