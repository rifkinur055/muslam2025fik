import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Button } from './ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar as CalendarComponent } from './ui/calendar';
import { useMuseumData } from './MuseumDataContext';
import { 
  Users, 
  Search,
  MapPin,
  Calendar,
  Clock,
  User,
  UserPlus,
  Filter,
  CalendarRange,
  X,
  Download,
  FileSpreadsheet
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import * as XLSX from 'xlsx';

interface Visitor {
  id: number;
  name: string;
  domicile: string;
  numberOfPeople: number;
  visitDate: string;
  visitTime: string;
  timestamp: string;
}

type FilterType = 'all' | '30days' | '90days' | 'custom';

interface DateRange {
  from: Date | undefined;
  to: Date | undefined;
}

// Helper functions to format date and time
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
};

const formatTime = (timeString: string) => {
  // timeString is in format "HH:MM:SS"
  return timeString.substring(0, 5); // Get "HH:MM"
};

export function VisitorList() {
  const { visitors, totalVisitorCount } = useMuseumData();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredVisitors, setFilteredVisitors] = useState<Visitor[]>([]);
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [dateRange, setDateRange] = useState<DateRange>({ from: undefined, to: undefined });

  // Filter visitors based on search query and date filter
  useEffect(() => {
    let filtered = [...visitors];

    // Apply date filter first
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (filterType) {
      case '30days': {
        const thirtyDaysAgo = new Date(today);
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        filtered = filtered.filter(visitor => {
          const visitDate = new Date(visitor.visitDate);
          return visitDate >= thirtyDaysAgo && visitDate <= today;
        });
        break;
      }
      case '90days': {
        const ninetyDaysAgo = new Date(today);
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
        filtered = filtered.filter(visitor => {
          const visitDate = new Date(visitor.visitDate);
          return visitDate >= ninetyDaysAgo && visitDate <= today;
        });
        break;
      }
      case 'custom': {
        if (dateRange.from && dateRange.to) {
          const fromDate = new Date(dateRange.from);
          fromDate.setHours(0, 0, 0, 0);
          const toDate = new Date(dateRange.to);
          toDate.setHours(23, 59, 59, 999);
          
          filtered = filtered.filter(visitor => {
            const visitDate = new Date(visitor.visitDate);
            return visitDate >= fromDate && visitDate <= toDate;
          });
        }
        break;
      }
      case 'all':
      default:
        // Show all visitors
        break;
    }

    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(visitor =>
        visitor.name.toLowerCase().includes(query) ||
        visitor.domicile.toLowerCase().includes(query)
      );
    }

    setFilteredVisitors(filtered);
  }, [searchQuery, visitors, filterType, dateRange]);

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format time for display
  const formatTime = (timeString: string) => {
    if (!timeString) return '-';
    return timeString.substring(0, 5) + ' WITA';
  };

  // Reset custom date range when changing filter type
  const handleFilterChange = (value: FilterType) => {
    setFilterType(value);
    if (value !== 'custom') {
      setDateRange({ from: undefined, to: undefined });
    }
  };

  // Clear custom date range
  const clearDateRange = () => {
    setDateRange({ from: undefined, to: undefined });
  };

  // Calculate filtered statistics
  const filteredTotalVisitorCount = filteredVisitors.reduce(
    (sum, visitor) => sum + visitor.numberOfPeople,
    0
  );

  const filteredAverageGroup = filteredVisitors.length > 0
    ? (filteredTotalVisitorCount / filteredVisitors.length).toFixed(1)
    : '0';

  // Download Excel function
  const downloadExcel = () => {
    if (filteredVisitors.length === 0) {
      alert('Tidak ada data untuk diunduh');
      return;
    }

    // Prepare data for Excel
    const excelData = filteredVisitors
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .map((visitor, index) => ({
        'No': index + 1,
        'Nama Pengunjung': visitor.name,
        'Domisili': visitor.domicile,
        'Jumlah Orang': visitor.numberOfPeople,
        'Tanggal Kunjungan': formatDate(visitor.visitDate),
        'Waktu': formatTime(visitor.visitTime),
        'Timestamp Registrasi': new Date(visitor.timestamp).toLocaleString('id-ID', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        })
      }));

    // Create worksheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);

    // Set column widths
    worksheet['!cols'] = [
      { wch: 5 },   // No
      { wch: 25 },  // Nama Pengunjung
      { wch: 20 },  // Domisili
      { wch: 12 },  // Jumlah Orang
      { wch: 30 },  // Tanggal Kunjungan
      { wch: 15 },  // Waktu
      { wch: 20 }   // Timestamp Registrasi
    ];

    // Create workbook
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Pengunjung');

    // Generate filename based on filter
    let filename = 'Data_Pengunjung_Museum_Lambung_Mangkurat';
    
    if (filterType === '30days') {
      filename += '_30_Hari_Terakhir';
    } else if (filterType === '90days') {
      filename += '_90_Hari_Terakhir';
    } else if (filterType === 'custom' && dateRange.from && dateRange.to) {
      const fromDate = format(dateRange.from, 'dd-MMM-yyyy', { locale: localeId });
      const toDate = format(dateRange.to, 'dd-MMM-yyyy', { locale: localeId });
      filename += `_${fromDate}_sampai_${toDate}`;
    } else {
      filename += '_Semua_Data';
    }

    // Add timestamp to filename
    const timestamp = format(new Date(), 'yyyyMMdd_HHmmss');
    filename += `_${timestamp}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, filename);
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Pengunjung</p>
                <p className="text-3xl font-bold text-blue-700">{filteredTotalVisitorCount.toLocaleString('id-ID')}</p>
                <p className="text-xs text-gray-500 mt-1">Orang</p>
              </div>
              <div className="p-3 bg-blue-500 rounded-full">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-gradient-to-br from-green-50 to-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Registrasi</p>
                <p className="text-3xl font-bold text-green-700">{filteredVisitors.length}</p>
                <p className="text-xs text-gray-500 mt-1">Kunjungan</p>
              </div>
              <div className="p-3 bg-green-500 rounded-full">
                <UserPlus className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Rata-rata Grup</p>
                <p className="text-3xl font-bold text-purple-700">{filteredAverageGroup}</p>
                <p className="text-xs text-gray-500 mt-1">Orang/kunjungan</p>
              </div>
              <div className="p-3 bg-purple-500 rounded-full">
                <User className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visitor Data Table */}
      <Card className="border-yellow-200">
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-yellow-600" />
                  Data Pengunjung Museum
                </CardTitle>
                <CardDescription>
                  Daftar lengkap pengunjung yang telah melakukan registrasi
                </CardDescription>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                {/* Download Excel Button */}
                <Button
                  onClick={downloadExcel}
                  disabled={filteredVisitors.length === 0}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download Excel
                </Button>

                {/* Search Bar */}
                <div className="w-full sm:min-w-[300px]">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Cari nama atau domisili..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Date Filter Section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
              <div className="w-full sm:w-auto">
                <Label className="text-xs text-gray-600 mb-2 block">Filter Periode</Label>
                <Select value={filterType} onValueChange={(value) => handleFilterChange(value as FilterType)}>
                  <SelectTrigger className="w-full sm:w-[200px]">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <SelectValue placeholder="Pilih periode" />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Periode</SelectItem>
                    <SelectItem value="30days">30 Hari Terakhir</SelectItem>
                    <SelectItem value="90days">90 Hari Terakhir</SelectItem>
                    <SelectItem value="custom">Rentang Tanggal</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Custom Date Range Picker */}
              {filterType === 'custom' && (
                <div className="flex items-end gap-2 w-full sm:w-auto">
                  <div>
                    <Label className="text-xs text-gray-600 mb-2 block">Dari Tanggal</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full sm:w-[150px] justify-start text-left"
                        >
                          <CalendarRange className="mr-2 h-4 w-4" />
                          {dateRange.from ? (
                            format(dateRange.from, 'dd MMM yyyy', { locale: localeId })
                          ) : (
                            <span className="text-gray-400">Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={dateRange.from}
                          onSelect={(date) => setDateRange({ ...dateRange, from: date })}
                          locale={localeId}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <Label className="text-xs text-gray-600 mb-2 block">Sampai Tanggal</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-full sm:w-[150px] justify-start text-left"
                        >
                          <CalendarRange className="mr-2 h-4 w-4" />
                          {dateRange.to ? (
                            format(dateRange.to, 'dd MMM yyyy', { locale: localeId })
                          ) : (
                            <span className="text-gray-400">Pilih tanggal</span>
                          )}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <CalendarComponent
                          mode="single"
                          selected={dateRange.to}
                          onSelect={(date) => setDateRange({ ...dateRange, to: date })}
                          locale={localeId}
                          disabled={(date) => dateRange.from ? date < dateRange.from : false}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </div>

                  {(dateRange.from || dateRange.to) && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={clearDateRange}
                      className="h-10 w-10"
                      title="Reset tanggal"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}

              {/* Active Filter Info */}
              {filterType !== 'all' && (
                <div className="flex items-center gap-2 text-sm text-gray-600 ml-auto">
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 border-0">
                    {filterType === '30days' && '30 hari terakhir'}
                    {filterType === '90days' && '90 hari terakhir'}
                    {filterType === 'custom' && dateRange.from && dateRange.to && (
                      `${format(dateRange.from, 'dd MMM', { locale: localeId })} - ${format(dateRange.to, 'dd MMM yyyy', { locale: localeId })}`
                    )}
                    {filterType === 'custom' && (!dateRange.from || !dateRange.to) && (
                      'Pilih rentang tanggal'
                    )}
                  </Badge>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredVisitors.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">
                {searchQuery ? 'Tidak ada pengunjung yang cocok dengan pencarian' : 'Belum ada pengunjung yang terdaftar'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">No</TableHead>
                    <TableHead>Nama Pengunjung</TableHead>
                    <TableHead>Domisili</TableHead>
                    <TableHead className="text-center">Jumlah Orang</TableHead>
                    <TableHead>Tanggal Kunjungan</TableHead>
                    <TableHead>Waktu</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredVisitors
                    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                    .map((visitor, index) => (
                      <TableRow key={visitor.id}>
                        <TableCell className="font-medium">{index + 1}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
                              <User className="h-4 w-4 text-white" />
                            </div>
                            <div>
                              <p className="font-medium">{visitor.name}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{visitor.domicile}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className="bg-blue-100 text-blue-700 border-0">
                            {visitor.numberOfPeople} orang
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-gray-400" />
                            <span className="text-sm">{formatDate(visitor.visitDate)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span className="text-sm">{formatTime(visitor.visitTime)}</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Export Info */}
      <Card className="border-gray-200 bg-gradient-to-br from-gray-50 to-white">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex items-center gap-3 text-sm text-gray-600 flex-1">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Users className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="font-medium text-gray-800">Informasi</p>
                <p className="text-xs">
                  Data pengunjung tersimpan secara otomatis dan tersinkronisasi di semua perangkat
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <div className="p-2 bg-green-100 rounded-lg">
                <FileSpreadsheet className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium text-gray-800">Export Data</p>
                <p className="text-xs">
                  Klik tombol "Download Excel" untuk mengunduh data dalam format .xlsx
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
