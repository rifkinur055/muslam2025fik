import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { safeLocalStorage } from '../utils/localStorage';
import { 
  Users, 
  Calendar, 
  Clock, 
  Search,
  Download,
  Filter,
  TrendingUp,
  Eye,
  UserCheck,
  Home,
  BarChart3,
  PieChart
} from 'lucide-react';

interface VisitorRecord {
  id: number;
  name: string;
  domicile: string;
  numberOfPeople: number;
  visitDate: string;
  visitTime: string;
  timestamp: string;
}

export function VisitorStatistics() {
  const [visitors, setVisitors] = useState<VisitorRecord[]>([]);
  const [filteredVisitors, setFilteredVisitors] = useState<VisitorRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [stats, setStats] = useState({
    totalVisitors: 0,
    totalPeople: 0,
    todayVisitors: 0,
    todayPeople: 0,
    thisWeekVisitors: 0,
    thisWeekPeople: 0,
    thisMonthVisitors: 0,
    thisMonthPeople: 0,
    averageGroupSize: 0
  });

  // Load visitor data on component mount
  useEffect(() => {
    const loadVisitorData = () => {
      const visitorData = safeLocalStorage.getItem('museumVisitors');
      if (visitorData) {
        try {
          const parsedVisitors = JSON.parse(visitorData);
          setVisitors(parsedVisitors);
          setFilteredVisitors(parsedVisitors);
          calculateStats(parsedVisitors);
        } catch (error) {
          console.error('Error parsing visitor data:', error);
          setVisitors([]);
          setFilteredVisitors([]);
        }
      }
    };

    loadVisitorData();
  }, []);

  // Calculate comprehensive statistics
  const calculateStats = (visitorList: VisitorRecord[]) => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Today's stats
    const todayVisitors = visitorList.filter(v => v.visitDate === today);
    const todayCount = todayVisitors.length;
    const todayPeopleCount = todayVisitors.reduce((sum, v) => sum + (v.numberOfPeople || 1), 0);

    // Week's stats
    const weekVisitors = visitorList.filter(v => v.visitDate >= weekAgo);
    const weekCount = weekVisitors.length;
    const weekPeopleCount = weekVisitors.reduce((sum, v) => sum + (v.numberOfPeople || 1), 0);

    // Month's stats
    const monthVisitors = visitorList.filter(v => v.visitDate >= monthAgo);
    const monthCount = monthVisitors.length;
    const monthPeopleCount = monthVisitors.reduce((sum, v) => sum + (v.numberOfPeople || 1), 0);

    // Total stats
    const totalPeopleCount = visitorList.reduce((sum, v) => sum + (v.numberOfPeople || 1), 0);
    const averageGroupSize = visitorList.length > 0 ? totalPeopleCount / visitorList.length : 0;

    setStats({
      totalVisitors: visitorList.length,
      totalPeople: totalPeopleCount,
      todayVisitors: todayCount,
      todayPeople: todayPeopleCount,
      thisWeekVisitors: weekCount,
      thisWeekPeople: weekPeopleCount,
      thisMonthVisitors: monthCount,
      thisMonthPeople: monthPeopleCount,
      averageGroupSize: Math.round(averageGroupSize * 10) / 10
    });
  };

  // Filter visitors based on search and date
  useEffect(() => {
    let filtered = visitors;

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(visitor => 
        visitor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        visitor.domicile.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Date filter
    if (dateFilter) {
      filtered = filtered.filter(visitor => visitor.visitDate === dateFilter);
    }

    setFilteredVisitors(filtered);
  }, [searchQuery, dateFilter, visitors]);

  // Export visitor data
  const handleExportData = () => {
    const csvContent = [
      ['No', 'Nama', 'Domisili', 'Jumlah Orang', 'Tanggal Kunjungan', 'Waktu Kunjungan', 'Timestamp'],
      ...filteredVisitors.map((visitor, index) => [
        index + 1,
        visitor.name,
        visitor.domicile,
        visitor.numberOfPeople || 1,
        visitor.visitDate,
        visitor.visitTime,
        new Date(visitor.timestamp).toLocaleString('id-ID')
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `data-pengunjung-museum-${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Get domicile statistics
  const getDomicileStatistics = () => {
    const domicileCount: Record<string, { count: number; people: number }> = {};
    visitors.forEach(visitor => {
      const domicile = visitor.domicile || 'Tidak Diketahui';
      if (!domicileCount[domicile]) {
        domicileCount[domicile] = { count: 0, people: 0 };
      }
      domicileCount[domicile].count += 1;
      domicileCount[domicile].people += visitor.numberOfPeople || 1;
    });

    return Object.entries(domicileCount)
      .sort(([,a], [,b]) => b.people - a.people)
      .slice(0, 5);
  };

  // Get group size statistics
  const getGroupSizeStatistics = () => {
    const groupSizes: Record<string, number> = {
      'Individual (1 orang)': 0,
      'Pasangan (2 orang)': 0,
      'Keluarga Kecil (3-4 orang)': 0,
      'Keluarga Besar (5-10 orang)': 0,
      'Grup Besar (>10 orang)': 0
    };

    visitors.forEach(visitor => {
      const size = visitor.numberOfPeople || 1;
      if (size === 1) {
        groupSizes['Individual (1 orang)']++;
      } else if (size === 2) {
        groupSizes['Pasangan (2 orang)']++;
      } else if (size >= 3 && size <= 4) {
        groupSizes['Keluarga Kecil (3-4 orang)']++;
      } else if (size >= 5 && size <= 10) {
        groupSizes['Keluarga Besar (5-10 orang)']++;
      } else {
        groupSizes['Grup Besar (>10 orang)']++;
      }
    });

    return Object.entries(groupSizes).filter(([, count]) => count > 0);
  };

  const topDomiciles = getDomicileStatistics();
  const groupSizeData = getGroupSizeStatistics();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Statistik Pengunjung</h2>
          <p className="text-gray-600">Data pengunjung aplikasi Museum Lambung Mangkurat</p>
        </div>
        <Button onClick={handleExportData} className="bg-green-600 hover:bg-green-700">
          <Download className="h-4 w-4 mr-2" />
          Export Data
        </Button>
      </div>

      {/* Main Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Pengunjung</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalVisitors}</p>
                <p className="text-xs text-gray-500">{stats.totalPeople} total orang</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserCheck className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Hari Ini</p>
                <p className="text-2xl font-bold text-gray-900">{stats.todayVisitors}</p>
                <p className="text-xs text-gray-500">{stats.todayPeople} total orang</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Minggu Ini</p>
                <p className="text-2xl font-bold text-gray-900">{stats.thisWeekVisitors}</p>
                <p className="text-xs text-gray-500">{stats.thisWeekPeople} total orang</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Rata-rata Grup</p>
                <p className="text-2xl font-bold text-gray-900">{stats.averageGroupSize}</p>
                <p className="text-xs text-gray-500">orang per grup</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Domiciles */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5 text-yellow-600" />
              Domisili Pengunjung Teratas
            </CardTitle>
            <CardDescription>
              5 domisili dengan pengunjung terbanyak
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topDomiciles.map(([domicile, data], index) => (
                <div key={domicile} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-bold text-yellow-700">{index + 1}</span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{domicile}</p>
                      <p className="text-sm text-gray-500">{data.count} kunjungan • {data.people} orang</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                    {((data.people / stats.totalPeople) * 100).toFixed(1)}%
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Group Size Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="h-5 w-5 text-blue-600" />
              Analisis Ukuran Grup
            </CardTitle>
            <CardDescription>
              Distribusi pengunjung berdasarkan ukuran grup
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {groupSizeData.map(([category, count], index) => {
                const percentage = (count / stats.totalVisitors) * 100;
                return (
                  <div key={category} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700">{category}</span>
                      <span className="text-gray-500">{count} grup ({percentage.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visitor List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-blue-600" />
            Data Pengunjung
          </CardTitle>
          <CardDescription>
            Daftar lengkap pengunjung yang telah mendaftar
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Cari nama atau domisili..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setDateFilter('');
              }}
              className="w-full md:w-auto"
            >
              <Filter className="h-4 w-4 mr-2" />
              Reset Filter
            </Button>
          </div>

          {/* Visitor List */}
          <div className="space-y-4">
            {filteredVisitors.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">
                  {visitors.length === 0 
                    ? 'Belum ada pengunjung yang terdaftar'
                    : 'Tidak ada pengunjung yang sesuai dengan filter'
                  }
                </p>
              </div>
            ) : (
              filteredVisitors.map((visitor, index) => (
                <Card key={visitor.id} className="border border-gray-200 hover:border-yellow-300 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-bold text-yellow-700">
                            {index + 1}
                          </span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{visitor.name}</h4>
                          <div className="space-y-1 mt-1">
                            <p className="text-sm text-gray-600 flex items-center gap-1">
                              <Home className="h-3 w-3" />
                              {visitor.domicile}
                            </p>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs">
                                <Users className="h-3 w-3 mr-1" />
                                {visitor.numberOfPeople || 1} orang
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 text-sm text-gray-500 mb-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(visitor.visitDate).toLocaleDateString('id-ID')}
                        </div>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Clock className="h-3 w-3" />
                          {visitor.visitTime}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Pagination Info */}
          {filteredVisitors.length > 0 && (
            <div className="mt-6 text-center text-sm text-gray-500">
              Menampilkan {filteredVisitors.length} dari {visitors.length} pengunjung
              {filteredVisitors.length > 0 && (
                <span className="ml-2">
                  • Total {filteredVisitors.reduce((sum, v) => sum + (v.numberOfPeople || 1), 0)} orang
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}