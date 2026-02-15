import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './ui/dialog';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useMuseumData } from './MuseumDataContext';
import { VisitorList } from './VisitorList';
import { DomicileChart } from './DomicileChart';
import { toast } from 'sonner@2.0.3';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Save, 
  Eye, 
  Image,
  FileText,
  CheckCircle,
  X,
  ArrowLeft,
  Upload,
  BarChart3,
  BookOpen,
  Users,
  Settings,
  Award,
  MessageCircle,
  Star,
  ThumbsUp,
  ThumbsDown,
  Clock,
  LogOut,
  Calendar,
  Brain,
  HelpCircle,
  Lightbulb
} from 'lucide-react';

interface AdminPanelProps {
  onBack: () => void;
  onLogout?: () => void;
}

export function AdminPanel({ onBack, onLogout }: AdminPanelProps) {
  const { categories, collections, materials, museumInfo, visitors, totalVisitorCount, comments, knowledgeBase, addCategory, deleteCategory, addCollection, updateCollection, deleteCollection, addMaterial, updateMaterial, deleteMaterial, updateMuseumInfo, approveComment, rejectComment, deleteComment, addKnowledgeBase, updateKnowledgeBase, deleteKnowledgeBase } = useMuseumData();
  const [activeTab, setActiveTab] = useState('overview');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [isAddingCollection, setIsAddingCollection] = useState(false);
  const [isEditingCollection, setIsEditingCollection] = useState(false);
  const [editingCollectionId, setEditingCollectionId] = useState<number | null>(null);
  const [isAddingMaterial, setIsAddingMaterial] = useState(false);
  const [isEditingMaterial, setIsEditingMaterial] = useState(false);
  const [editingMaterialId, setEditingMaterialId] = useState<number | null>(null);
  const [isSavingCollection, setIsSavingCollection] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState<string>('all'); // Format: 'YYYY-MM' or 'all'
  
  // Knowledge Base states
  const [isAddingKB, setIsAddingKB] = useState(false);
  const [isEditingKB, setIsEditingKB] = useState(false);
  const [editingKBId, setEditingKBId] = useState<number | null>(null);
  const [newKB, setNewKB] = useState({
    pertanyaan: '',
    jawaban: '',
    kategori_kb: '',
    tags: [] as string[],
    is_active: true
  });

  // Generate list of available months from visitor data
  const availableMonths = React.useMemo(() => {
    if (visitors.length === 0) return [];
    
    const monthsSet = new Set<string>();
    visitors.forEach(visitor => {
      // visitDate is in format "YYYY-MM-DD", so we can extract month directly
      const monthKey = visitor.visitDate.substring(0, 7); // Get "YYYY-MM"
      monthsSet.add(monthKey);
    });
    
    return Array.from(monthsSet).sort().reverse(); // Most recent first
  }, [visitors]);

  // Filter visitors based on selected month
  const filteredVisitors = React.useMemo(() => {
    if (selectedMonth === 'all') return visitors;
    
    return visitors.filter(visitor => {
      // visitDate is in format "YYYY-MM-DD", so we can extract month directly
      const monthKey = visitor.visitDate.substring(0, 7); // Get "YYYY-MM"
      return monthKey === selectedMonth;
    });
  }, [visitors, selectedMonth]);

  // Calculate filtered total visitor count
  const filteredTotalVisitorCount = React.useMemo(() => {
    return filteredVisitors.reduce((sum, visitor) => sum + visitor.numberOfPeople, 0);
  }, [filteredVisitors]);

  // Format month for display
  const formatMonthDisplay = (monthKey: string) => {
    const [year, month] = monthKey.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long' });
  };

  /**
   * Helper function to convert image file to base64 string
   * This allows images to be stored in localStorage without requiring a server
   * @param file - The image file to convert
   * @returns Promise resolving to base64 data URL string
   */
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  /**
   * Handle image file upload with validation
   * Validates file size (max 2MB) and file type (images only)
   * Converts valid files to base64 and passes to callback
   * @param event - File input change event
   * @param callback - Function to call with the base64 string
   */
  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    callback: (base64: string) => void
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      console.log('No file selected');
      return;
    }

    console.log('File selected:', file.name, 'Size:', file.size, 'Type:', file.type);
    
    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('❌ Ukuran file terlalu besar!', {
        description: `File ${file.name} berukuran ${(file.size / 1024 / 1024).toFixed(2)}MB. Maksimal 2MB.`
      });
      event.target.value = ''; // Reset input
      return;
    }
    
    // Check file type
    if (!file.type.startsWith('image/')) {
      toast.error('❌ File harus berupa gambar!', {
        description: `Tipe file: ${file.type}. Hanya menerima JPG, PNG, GIF, atau WebP.`
      });
      event.target.value = ''; // Reset input
      return;
    }

    try {
      console.log('Converting file to base64...');
      const base64 = await convertFileToBase64(file);
      console.log('Base64 conversion successful, length:', base64.length);
      callback(base64);
      toast.success('✅ Gambar berhasil diunggah!', {
        description: `File: ${file.name} (${(file.size / 1024).toFixed(0)}KB)`
      });
      event.target.value = ''; // Reset input untuk allow upload ulang
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('❌ Gagal mengunggah gambar!', {
        description: error instanceof Error ? error.message : 'Terjadi kesalahan saat memproses gambar'
      });
      event.target.value = ''; // Reset input
    }
  };

  // Konstanta untuk klasifikasi standar museum Indonesia (12 kategori)
  const KLASIFIKASI_STANDAR = [
    'Geologika',
    'Biologika',
    'Etnografika',
    'Arkeologika',
    'Historika',
    'Numismatika',
    'Filologika',
    'Keramologika',
    'Seni Rupa',
    'Teknologika',
    'Heraldika',
    'Lain-lain'
  ];

  // Konstanta untuk ruang museum Lambung Mangkurat (5 ruang)
  const RUANG_MUSEUM = [
    'Ruang Induk Atas',
    'Ruang Induk Bawah',
    'Ruang Temporer',
    'Ruang Kain',
    'Ruang Keramik'
  ];

  const [newCategory, setNewCategory] = useState({
    nama_kategori: '',
    deskripsi_kategori: '',
    gambar_kategori: '',
    klasifikasi_standar: '',
    ruang_museum: ''
  });

  const [newCollection, setNewCollection] = useState({
    kategori_id: '',
    nama_koleksi: '',
    deskripsi: '',
    tahun_koleksi: '',
    gambar_utama: '',
    lokasi_display: '',
    nomor_inventaris: '',
    nomor_registrasi: '',
    asal_usul: '',
    ruang_penyimpanan: '',
    klasifikasi: '',
    nilai_sejarah: '',
    kondisi: '',
    cara_perolehan: '',
    bahan: ''
  });

  const [newMaterial, setNewMaterial] = useState({
    collection_id: '',
    judul: '',
    konten: '',
    tipe_media: 'video',
    durasi_estimasi: '',
    tingkat_kesulitan: 'pemula'
  });

  const [editMuseumInfo, setEditMuseumInfo] = useState(() => ({
    ...museumInfo,
    misi: museumInfo?.misi || [],
    fasilitas: museumInfo?.fasilitas || []
  }));
  const [newMisi, setNewMisi] = useState('');
  const [newFasilitas, setNewFasilitas] = useState('');

  // Update editMuseumInfo when museumInfo changes
  useEffect(() => {
    setEditMuseumInfo({
      ...museumInfo,
      misi: museumInfo?.misi || [],
      fasilitas: museumInfo?.fasilitas || []
    });
  }, [museumInfo]);

  const handleAddCategory = () => {
    console.log('=== handleAddCategory called ===');
    console.log('Category data:', newCategory);
    
    // Validasi field wajib
    if (!newCategory.nama_kategori || !newCategory.nama_kategori.trim()) {
      toast.error('❌ Nama kategori wajib diisi!');
      return;
    }
    
    if (!newCategory.deskripsi_kategori || !newCategory.deskripsi_kategori.trim()) {
      toast.error('❌ Deskripsi kategori wajib diisi!');
      return;
    }
    
    console.log('Validation passed, calling addCategory...');
    addCategory(newCategory);
    setNewCategory({ 
      nama_kategori: '', 
      deskripsi_kategori: '', 
      gambar_kategori: '',
      klasifikasi_standar: '',
      ruang_museum: ''
    });
    setIsAddingCategory(false);
    toast.success('✅ Kategori berhasil ditambahkan!', {
      description: 'Kategori baru telah tersimpan dan dapat dilihat di halaman utama'
    });
  };

  // Handler untuk auto-fill klasifikasi dan ruang penyimpanan dari kategori yang dipilih
  const handleCategorySelect = (categoryId: string) => {
    const selectedCategory = categories.find(cat => cat.id.toString() === categoryId);
    if (selectedCategory) {
      setNewCollection({
        ...newCollection,
        kategori_id: categoryId,
        klasifikasi: selectedCategory.klasifikasi_standar || newCollection.klasifikasi,
        ruang_penyimpanan: selectedCategory.ruang_museum || newCollection.ruang_penyimpanan
      });
      
      // Show toast notification untuk menginformasikan auto-fill
      if (selectedCategory.klasifikasi_standar || selectedCategory.ruang_museum) {
        toast.success('✅ Klasifikasi dan ruang otomatis terisi!', {
          description: `Berdasarkan kategori: ${selectedCategory.nama_kategori}`
        });
      }
    } else {
      setNewCollection({...newCollection, kategori_id: categoryId});
    }
  };

  const handleAddCollection = async () => {
    console.log('=== handleAddCollection called ===');
    console.log('Form data:', newCollection);
    
    // Validasi field yang wajib
    if (!newCollection.nama_koleksi || !newCollection.nama_koleksi.trim()) {
      console.log('Validation failed: nama_koleksi is empty');
      toast.error('❌ Nama koleksi wajib diisi!');
      return;
    }
    
    if (!newCollection.kategori_id) {
      console.log('Validation failed: kategori_id is empty');
      toast.error('❌ Kategori wajib dipilih!');
      return;
    }

    console.log('Validation passed, calling addCollection...');
    setIsSavingCollection(true);
    
    try {
      const collectionToAdd = {
        kategori_id: parseInt(newCollection.kategori_id),
        nama_koleksi: newCollection.nama_koleksi,
        deskripsi: newCollection.deskripsi,
        tahun_koleksi: parseInt(newCollection.tahun_koleksi) || 0,
        gambar_utama: newCollection.gambar_utama,
        lokasi_display: newCollection.lokasi_display,
        nomor_inventaris: newCollection.nomor_inventaris,
        nomor_registrasi: newCollection.nomor_registrasi,
        asal_usul: newCollection.asal_usul,
        ruang_penyimpanan: newCollection.ruang_penyimpanan,
        klasifikasi: newCollection.klasifikasi,
        nilai_sejarah: newCollection.nilai_sejarah,
        kondisi: newCollection.kondisi,
        cara_perolehan: newCollection.cara_perolehan,
        bahan: newCollection.bahan
      };
      
      console.log('Data to be added:', collectionToAdd);
      addCollection(collectionToAdd);
      console.log('addCollection called successfully');
      
      // Small delay to ensure state updates
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Reset form
      setNewCollection({
        kategori_id: '',
        nama_koleksi: '',
        deskripsi: '',
        tahun_koleksi: '',
        gambar_utama: '',
        lokasi_display: '',
        nomor_inventaris: '',
        nomor_registrasi: '',
        asal_usul: '',
        ruang_penyimpanan: '',
        klasifikasi: '',
        nilai_sejarah: '',
        kondisi: '',
        cara_perolehan: '',
        bahan: ''
      });
      
      console.log('Form reset');
      setIsAddingCollection(false);
      console.log('Dialog closed');
      
      toast.success('✅ Koleksi berhasil ditambahkan!', {
        description: 'Koleksi baru telah tersimpan dan dapat dilihat di halaman koleksi',
        duration: 3000
      });
      console.log('Toast displayed');
    } catch (error) {
      console.error('Error adding collection:', error);
      toast.error('❌ Gagal menambahkan koleksi. Silakan coba lagi.');
    } finally {
      setIsSavingCollection(false);
    }
  };

  const handleDeleteCategory = (id: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus kategori ini?\n\nSemua koleksi dalam kategori ini juga akan dihapus.')) {
      deleteCategory(id);
      toast.success('✅ Kategori berhasil dihapus!', {
        description: 'Kategori telah dihapus dari sistem'
      });
    }
  };

  const handleEditCollection = (collection: any) => {
    setEditingCollectionId(collection.id);
    setNewCollection({
      kategori_id: collection.kategori_id.toString(),
      nama_koleksi: collection.nama_koleksi,
      deskripsi: collection.deskripsi,
      tahun_koleksi: collection.tahun_koleksi.toString(),
      gambar_utama: collection.gambar_utama,
      lokasi_display: collection.lokasi_display,
      nomor_inventaris: collection.nomor_inventaris,
      nomor_registrasi: collection.nomor_registrasi,
      asal_usul: collection.asal_usul,
      ruang_penyimpanan: collection.ruang_penyimpanan,
      klasifikasi: collection.klasifikasi,
      nilai_sejarah: collection.nilai_sejarah,
      kondisi: collection.kondisi,
      cara_perolehan: collection.cara_perolehan,
      bahan: collection.bahan
    });
    setIsEditingCollection(true);
  };

  const handleUpdateCollection = async () => {
    if (!newCollection.nama_koleksi || !newCollection.kategori_id) {
      toast.error('❌ Nama koleksi dan kategori wajib diisi!');
      return;
    }

    try {
      setIsSavingCollection(true);

      const collectionToUpdate = {
        kategori_id: parseInt(newCollection.kategori_id),
        nama_koleksi: newCollection.nama_koleksi,
        deskripsi: newCollection.deskripsi,
        tahun_koleksi: parseInt(newCollection.tahun_koleksi) || 0,
        gambar_utama: newCollection.gambar_utama,
        lokasi_display: newCollection.lokasi_display,
        nomor_inventaris: newCollection.nomor_inventaris,
        nomor_registrasi: newCollection.nomor_registrasi,
        asal_usul: newCollection.asal_usul,
        ruang_penyimpanan: newCollection.ruang_penyimpanan,
        klasifikasi: newCollection.klasifikasi,
        nilai_sejarah: newCollection.nilai_sejarah,
        kondisi: newCollection.kondisi,
        cara_perolehan: newCollection.cara_perolehan,
        bahan: newCollection.bahan
      };

      updateCollection(editingCollectionId!, collectionToUpdate);

      // Reset form
      setNewCollection({
        kategori_id: '',
        nama_koleksi: '',
        deskripsi: '',
        tahun_koleksi: '',
        gambar_utama: '',
        lokasi_display: '',
        nomor_inventaris: '',
        nomor_registrasi: '',
        asal_usul: '',
        ruang_penyimpanan: '',
        klasifikasi: '',
        nilai_sejarah: '',
        kondisi: '',
        cara_perolehan: '',
        bahan: ''
      });

      setIsEditingCollection(false);
      setEditingCollectionId(null);

      toast.success('✅ Koleksi berhasil diperbarui!', {
        description: 'Perubahan telah tersimpan',
        duration: 3000
      });
    } catch (error) {
      console.error('Error updating collection:', error);
      toast.error('❌ Gagal memperbarui koleksi. Silakan coba lagi.');
    } finally {
      setIsSavingCollection(false);
    }
  };

  const handleDeleteCollection = (id: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus koleksi ini?')) {
      deleteCollection(id);
      toast.success('✅ Koleksi berhasil dihapus!', {
        description: 'Koleksi telah dihapus dari sistem'
      });
    }
  };

  const handleAddMaterial = () => {
    if (newMaterial.judul && newMaterial.collection_id && newMaterial.konten) {
      addMaterial({
        collection_id: parseInt(newMaterial.collection_id),
        judul: newMaterial.judul,
        konten: newMaterial.konten,
        tipe_media: newMaterial.tipe_media,
        durasi_estimasi: parseInt(newMaterial.durasi_estimasi) || 10,
        tingkat_kesulitan: newMaterial.tingkat_kesulitan
      });
      setNewMaterial({
        collection_id: '',
        judul: '',
        konten: '',
        tipe_media: 'video',
        durasi_estimasi: '',
        tingkat_kesulitan: 'pemula'
      });
      setIsAddingMaterial(false);
      toast.success('✅ Materi edukasi berhasil ditambahkan!', {
        description: 'Materi baru telah tersimpan dan dapat dilihat di halaman edukasi'
      });
    }
  };

  const handleDeleteMaterial = (id: number) => {
    if (confirm('Apakah Anda yakin ingin menghapus materi ini?')) {
      deleteMaterial(id);
      toast.success('✅ Materi berhasil dihapus!', {
        description: 'Materi telah dihapus dari sistem'
      });
    }
  };

  const handleEditMaterial = (material: any) => {
    setEditingMaterialId(material.id);
    setNewMaterial({
      collection_id: material.collection_id.toString(),
      judul: material.judul,
      konten: material.konten,
      tipe_media: material.tipe_media,
      durasi_estimasi: material.durasi_estimasi.toString(),
      tingkat_kesulitan: material.tingkat_kesulitan
    });
    setIsEditingMaterial(true);
  };

  const handleUpdateMaterial = () => {
    if (!newMaterial.judul || !newMaterial.collection_id || !newMaterial.konten) {
      toast.error('❌ Judul, koleksi, dan konten materi wajib diisi!');
      return;
    }

    try {
      updateMaterial(editingMaterialId!, {
        collection_id: parseInt(newMaterial.collection_id),
        judul: newMaterial.judul,
        konten: newMaterial.konten,
        tipe_media: newMaterial.tipe_media,
        durasi_estimasi: parseInt(newMaterial.durasi_estimasi) || 10,
        tingkat_kesulitan: newMaterial.tingkat_kesulitan
      });

      // Reset form
      setNewMaterial({
        collection_id: '',
        judul: '',
        konten: '',
        tipe_media: 'video',
        durasi_estimasi: '',
        tingkat_kesulitan: 'pemula'
      });

      setIsEditingMaterial(false);
      setEditingMaterialId(null);

      toast.success('✅ Materi berhasil diperbarui!', {
        description: 'Perubahan telah tersimpan',
        duration: 3000
      });
    } catch (error) {
      console.error('Error updating material:', error);
      toast.error('❌ Gagal memperbarui materi. Silakan coba lagi.');
    }
  };

  const getCategoryName = (id: number) => {
    const category = categories.find(cat => cat.id === id);
    return category ? category.nama_kategori : 'Unknown';
  };

  const getCollectionName = (id: number) => {
    const collection = collections.find(col => col.id === id);
    return collection ? collection.nama_koleksi : 'Unknown';
  };

  const getMediaBadgeColor = (type: string) => {
    switch (type) {
      case 'video':
        return 'bg-blue-100 text-blue-700 border-0';
      case 'image':
        return 'bg-green-100 text-green-700 border-0';
      case 'audio':
        return 'bg-purple-100 text-purple-700 border-0';
      case 'interactive':
        return 'bg-orange-100 text-orange-700 border-0';
      case 'text':
        return 'bg-gray-100 text-gray-700 border-0';
      default:
        return 'bg-gray-100 text-gray-700 border-0';
    }
  };

  const getDifficultyBadgeColor = (difficulty: string) => {
    switch (difficulty) {
      case 'pemula':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'menengah':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'lanjut':
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-yellow-50/30">
      {/* Header */}
      <header className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-black border-b border-yellow-300">
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="text-black hover:bg-black/10"
              >
                <ArrowLeft className="h-5 w-5 mr-2" />
                Kembali
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="bg-black text-yellow-400 border-0">
                <Settings className="h-3 w-3 mr-1" />
                Mode Administrator
              </Badge>
              {onLogout && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (confirm('Apakah Anda yakin ingin logout dari mode administrator?')) {
                      onLogout();
                    }
                  }}
                  className="text-black hover:bg-black/10"
                  title="Logout dari Admin Mode"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
          
          <div className="text-center">
            <h1 className="text-2xl font-bold text-black mb-1">Panel Administrator</h1>
            <p className="text-sm text-yellow-900">Museum Lambung Mangkurat - Manajemen Konten & Koleksi</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 pb-20 space-y-6 max-w-7xl">
        {/* Statistics Dashboard */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold mb-1">Dashboard Admin</h2>
                <p className="text-sm text-gray-600">
                  {selectedMonth === 'all' 
                    ? `Menampilkan semua data (${visitors.length} total registrasi)` 
                    : `Periode: ${formatMonthDisplay(selectedMonth)} (${filteredVisitors.length} registrasi)`}
                </p>
              </div>
              
              {/* Month Filter */}
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Calendar className="h-4 w-4 text-gray-600 flex-shrink-0" />
                <Label htmlFor="month-filter" className="text-sm font-medium whitespace-nowrap hidden sm:block">
                  Filter Periode:
                </Label>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger id="month-filter" className="w-full sm:w-[200px]">
                    <SelectValue placeholder="Pilih bulan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Periode</SelectItem>
                    {availableMonths.map(month => (
                      <SelectItem key={month} value={month}>
                        {formatMonthDisplay(month)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="border-yellow-200 bg-gradient-to-br from-yellow-50 to-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Kategori</p>
                      <p className="text-3xl font-bold text-yellow-700">{categories.length}</p>
                    </div>
                    <div className="p-3 bg-yellow-500 rounded-full">
                      <BookOpen className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Total Koleksi</p>
                      <p className="text-3xl font-bold text-amber-700">{collections.length}</p>
                    </div>
                    <div className="p-3 bg-amber-500 rounded-full">
                      <Image className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Materi Edukasi</p>
                      <p className="text-3xl font-bold text-orange-700">{materials.length}</p>
                    </div>
                    <div className="p-3 bg-orange-500 rounded-full">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-red-200 bg-gradient-to-br from-red-50 to-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">
                        Total Pengunjung
                        {selectedMonth !== 'all' && totalVisitorCount > 0 && (
                          <span className="ml-1 text-xs">
                            ({Math.round((filteredTotalVisitorCount / totalVisitorCount) * 100)}%)
                          </span>
                        )}
                      </p>
                      <p className="text-3xl font-bold text-red-700">{filteredTotalVisitorCount.toLocaleString('id-ID')}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {filteredVisitors.length} registrasi
                        {selectedMonth !== 'all' && visitors.length > 0 && (
                          <span className="ml-1">
                            dari {visitors.length}
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="p-3 bg-red-500 rounded-full">
                      <Users className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Komentar</p>
                      <p className="text-3xl font-bold text-purple-700">{comments.length}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {comments.filter(c => c.status === 'pending').length} pending
                      </p>
                    </div>
                    <div className="p-3 bg-purple-500 rounded-full">
                      <MessageCircle className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-600" />
                  Aksi Cepat
                </CardTitle>
                <CardDescription>Kelola konten museum dengan mudah</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  <Button 
                    className="h-auto flex-col gap-2 py-6 bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white"
                    onClick={() => setActiveTab('museum')}
                  >
                    <Settings className="h-8 w-8" />
                    <div className="text-center">
                      <div className="font-semibold">Edit Info Museum</div>
                      <div className="text-xs opacity-90">Ubah tentang museum</div>
                    </div>
                  </Button>

                  <Button 
                    className="h-auto flex-col gap-2 py-6 bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black"
                    onClick={() => setActiveTab('categories')}
                  >
                    <BookOpen className="h-8 w-8" />
                    <div className="text-center">
                      <div className="font-semibold">Kelola Kategori</div>
                      <div className="text-xs opacity-90">Tambah & edit kategori</div>
                    </div>
                  </Button>

                  <Button 
                    className="h-auto flex-col gap-2 py-6 bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black"
                    onClick={() => setActiveTab('collections')}
                  >
                    <Image className="h-8 w-8" />
                    <div className="text-center">
                      <div className="font-semibold">Kelola Koleksi</div>
                      <div className="text-xs opacity-90">Tambah & edit koleksi</div>
                    </div>
                  </Button>

                  <Button 
                    className="h-auto flex-col gap-2 py-6 bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white"
                    onClick={() => setActiveTab('materials')}
                  >
                    <FileText className="h-8 w-8" />
                    <div className="text-center">
                      <div className="font-semibold">Kelola Materi</div>
                      <div className="text-xs opacity-90">Tambah & edit pembelajaran</div>
                    </div>
                  </Button>

                  <Button 
                    className="h-auto flex-col gap-2 py-6 bg-gradient-to-br from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white"
                    onClick={() => setActiveTab('comments')}
                  >
                    <MessageCircle className="h-8 w-8" />
                    <div className="text-center">
                      <div className="font-semibold">Kelola Komentar</div>
                      <div className="text-xs opacity-90">Moderasi feedback</div>
                    </div>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-gray-600" />
                  Aktivitas Terbaru
                </CardTitle>
                <CardDescription>
                  {filteredVisitors.length > 0 ? `${Math.min(5, filteredVisitors.length)} registrasi pengunjung terakhir` : 'Belum ada aktivitas'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredVisitors.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Clock className="h-12 w-12 mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Belum ada registrasi pengunjung</p>
                    </div>
                  ) : (
                    filteredVisitors
                      .slice()
                      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                      .slice(0, 5)
                      .map((visitor, index) => {
                        const timeAgo = (() => {
                          const now = new Date();
                          const visitTime = new Date(visitor.timestamp);
                          const diffMs = now.getTime() - visitTime.getTime();
                          const diffMins = Math.floor(diffMs / 60000);
                          const diffHours = Math.floor(diffMs / 3600000);
                          const diffDays = Math.floor(diffMs / 86400000);

                          if (diffMins < 1) return 'Baru saja';
                          if (diffMins < 60) return `${diffMins} menit yang lalu`;
                          if (diffHours < 24) return `${diffHours} jam yang lalu`;
                          if (diffDays === 1) return 'Kemarin';
                          if (diffDays < 7) return `${diffDays} hari yang lalu`;
                          return visitTime.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
                        })();

                        const colors = ['green', 'blue', 'purple', 'orange', 'pink'];
                        const color = colors[index % colors.length];

                        return (
                          <div key={visitor.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                            <div className={`w-2 h-2 bg-${color}-500 rounded-full flex-shrink-0`}></div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">
                                <span className="text-gray-700">{visitor.name}</span>
                                {visitor.numberOfPeople > 1 && (
                                  <span className="text-gray-500"> ({visitor.numberOfPeople} orang)</span>
                                )}
                              </p>
                              <p className="text-xs text-gray-500 truncate">
                                {visitor.domicile} • {timeAgo}
                              </p>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
                {filteredVisitors.length > 5 && (
                  <div className="mt-4 pt-3 border-t border-gray-200">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActiveTab('visitors')}
                      className="w-full text-yellow-700 hover:text-yellow-800 hover:bg-yellow-50"
                    >
                      Lihat semua {filteredVisitors.length} registrasi →
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Domicile Charts - Grafik Pengunjung */}
            <div className="col-span-1 lg:col-span-2">
              <DomicileChart visitors={filteredVisitors} />
            </div>
          </div>
        )}

        {/* Tabs Navigation */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-8 bg-yellow-100 p-1">
            <TabsTrigger 
              value="overview"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              Dashboard
            </TabsTrigger>
            <TabsTrigger 
              value="museum"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              Tentang
            </TabsTrigger>
            <TabsTrigger 
              value="categories"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              Kategori
            </TabsTrigger>
            <TabsTrigger 
              value="collections"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              Koleksi
            </TabsTrigger>
            <TabsTrigger 
              value="materials"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              Materi
            </TabsTrigger>
            <TabsTrigger 
              value="comments"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              Komentar
            </TabsTrigger>
            <TabsTrigger 
              value="knowledge-base"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              <Brain className="w-3 h-3 mr-1 inline" /> AI KB
            </TabsTrigger>
            <TabsTrigger 
              value="visitors"
              className="data-[state=active]:bg-yellow-500 data-[state=active]:text-black text-xs"
            >
              Pengunjung
            </TabsTrigger>
          </TabsList>

          {/* Museum Info Tab */}
          <TabsContent value="museum" className="mt-6 space-y-6">
            <Card className="border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-yellow-600" />
                  Edit Informasi Museum
                </CardTitle>
                <CardDescription>Kelola informasi tentang Museum Lambung Mangkurat</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Informasi Dasar */}
                <div className="space-y-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <h3 className="font-semibold text-gray-800">Informasi Dasar</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="nama-museum">Nama Museum</Label>
                    <Input
                      id="nama-museum"
                      value={editMuseumInfo.nama_museum}
                      onChange={(e) => setEditMuseumInfo({...editMuseumInfo, nama_museum: e.target.value})}
                      placeholder="Museum Lambung Mangkurat"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="tagline">Tagline</Label>
                    <Input
                      id="tagline"
                      value={editMuseumInfo.tagline}
                      onChange={(e) => setEditMuseumInfo({...editMuseumInfo, tagline: e.target.value})}
                      placeholder="Tagline museum..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deskripsi-singkat">Deskripsi Singkat</Label>
                    <Textarea
                      id="deskripsi-singkat"
                      value={editMuseumInfo.deskripsi_singkat}
                      onChange={(e) => setEditMuseumInfo({...editMuseumInfo, deskripsi_singkat: e.target.value})}
                      placeholder="Deskripsi singkat museum..."
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deskripsi-lengkap">Deskripsi Lengkap</Label>
                    <Textarea
                      id="deskripsi-lengkap"
                      value={editMuseumInfo.deskripsi_lengkap}
                      onChange={(e) => setEditMuseumInfo({...editMuseumInfo, deskripsi_lengkap: e.target.value})}
                      placeholder="Deskripsi lengkap museum..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sejarah">Sejarah Museum</Label>
                    <Textarea
                      id="sejarah"
                      value={editMuseumInfo.sejarah}
                      onChange={(e) => setEditMuseumInfo({...editMuseumInfo, sejarah: e.target.value})}
                      placeholder="Sejarah museum..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gambar-hero">Gambar Hero</Label>
                    <div className="space-y-2">
                      <Input
                        id="gambar-hero"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, (base64) => 
                          setEditMuseumInfo({...editMuseumInfo, gambar_hero: base64})
                        )}
                        className="cursor-pointer"
                      />
                      <p className="text-xs text-gray-500">
                        Format: JPG, PNG, GIF, WebP | Maksimal: 2MB
                      </p>
                      {editMuseumInfo.gambar_hero && (
                        <div className="mt-2 relative">
                          <ImageWithFallback
                            src={editMuseumInfo.gambar_hero}
                            alt="Preview"
                            className="w-full h-32 object-cover rounded-lg"
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute top-2 right-2"
                            onClick={() => setEditMuseumInfo({...editMuseumInfo, gambar_hero: ''})}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Visi & Misi */}
                <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-gray-800">Visi & Misi</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="visi">Visi Museum</Label>
                    <Textarea
                      id="visi"
                      value={editMuseumInfo.visi}
                      onChange={(e) => setEditMuseumInfo({...editMuseumInfo, visi: e.target.value})}
                      placeholder="Visi museum..."
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Misi Museum</Label>
                    <div className="space-y-2">
                      {editMuseumInfo?.misi?.map((item, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <Textarea
                            value={item}
                            onChange={(e) => {
                              const newMisi = [...(editMuseumInfo?.misi || [])];
                              newMisi[index] = e.target.value;
                              setEditMuseumInfo({...editMuseumInfo, misi: newMisi});
                            }}
                            placeholder={`Misi ${index + 1}...`}
                            rows={2}
                            className="flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => {
                              const newMisi = (editMuseumInfo?.misi || []).filter((_, i) => i !== index);
                              setEditMuseumInfo({...editMuseumInfo, misi: newMisi});
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <Input
                          value={newMisi}
                          onChange={(e) => setNewMisi(e.target.value)}
                          placeholder="Tambah misi baru..."
                        />
                        <Button
                          onClick={() => {
                            if (newMisi.trim()) {
                              setEditMuseumInfo({
                                ...editMuseumInfo, 
                                misi: [...(editMuseumInfo?.misi || []), newMisi]
                              });
                              setNewMisi('');
                            }
                          }}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Jam Operasional & Lokasi */}
                <div className="space-y-4 p-4 bg-green-50 rounded-lg border border-green-200">
                  <h3 className="font-semibold text-gray-800">Jam Operasional & Lokasi</h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="jam-senin-jumat">Senin - Jumat</Label>
                      <Input
                        id="jam-senin-jumat"
                        value={editMuseumInfo.jam_operasional?.senin_jumat || ''}
                        onChange={(e) => setEditMuseumInfo({
                          ...editMuseumInfo, 
                          jam_operasional: {
                            ...(editMuseumInfo.jam_operasional || {}), 
                            senin_jumat: e.target.value
                          }
                        })}
                        placeholder="08.00 - 16.00 WITA"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="jam-sabtu-minggu">Sabtu - Minggu</Label>
                      <Input
                        id="jam-sabtu-minggu"
                        value={editMuseumInfo.jam_operasional?.sabtu_minggu || ''}
                        onChange={(e) => setEditMuseumInfo({
                          ...editMuseumInfo, 
                          jam_operasional: {
                            ...(editMuseumInfo.jam_operasional || {}), 
                            sabtu_minggu: e.target.value
                          }
                        })}
                        placeholder="Tutup"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="alamat">Alamat</Label>
                    <Input
                      id="alamat"
                      value={editMuseumInfo.lokasi?.alamat || ''}
                      onChange={(e) => setEditMuseumInfo({
                        ...editMuseumInfo, 
                        lokasi: {
                          ...(editMuseumInfo.lokasi || {}),
                          alamat: e.target.value
                        }
                      })}
                      placeholder="Jl. Ahmad Yani Km. 35.5"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="kota">Kota</Label>
                      <Input
                        id="kota"
                        value={editMuseumInfo.lokasi?.kota || ''}
                        onChange={(e) => setEditMuseumInfo({
                          ...editMuseumInfo, 
                          lokasi: {
                            ...(editMuseumInfo.lokasi || {}),
                            kota: e.target.value
                          }
                        })}
                        placeholder="Banjarbaru"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="provinsi">Provinsi</Label>
                      <Input
                        id="provinsi"
                        value={editMuseumInfo.lokasi?.provinsi || ''}
                        onChange={(e) => setEditMuseumInfo({
                          ...editMuseumInfo, 
                          lokasi: {
                            ...(editMuseumInfo.lokasi || {}),
                            provinsi: e.target.value
                          }
                        })}
                        placeholder="Kalimantan Selatan"
                      />
                    </div>
                  </div>
                </div>

                {/* Kontak */}
                <div className="space-y-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <h3 className="font-semibold text-gray-800">Informasi Kontak</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="telepon">Telepon</Label>
                    <Input
                      id="telepon"
                      value={editMuseumInfo.kontak?.telepon || ''}
                      onChange={(e) => setEditMuseumInfo({
                        ...editMuseumInfo, 
                        kontak: {
                          ...(editMuseumInfo.kontak || {}),
                          telepon: e.target.value
                        }
                      })}
                      placeholder="(0511) 4774517"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={editMuseumInfo.kontak?.email || ''}
                      onChange={(e) => setEditMuseumInfo({
                        ...editMuseumInfo, 
                        kontak: {
                          ...(editMuseumInfo.kontak || {}),
                          email: e.target.value
                        }
                      })}
                      placeholder="museumkalsel@example.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={editMuseumInfo.kontak?.website || ''}
                      onChange={(e) => setEditMuseumInfo({
                        ...editMuseumInfo, 
                        kontak: {
                          ...(editMuseumInfo.kontak || {}),
                          website: e.target.value
                        }
                      })}
                      placeholder="www.museumkalsel.go.id"
                    />
                  </div>
                </div>

                {/* Fasilitas */}
                <div className="space-y-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <h3 className="font-semibold text-gray-800">Fasilitas Museum</h3>
                  
                  <div className="space-y-2">
                    <Label>Daftar Fasilitas</Label>
                    <div className="space-y-2">
                      {editMuseumInfo?.fasilitas?.map((item, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Input
                            value={item}
                            onChange={(e) => {
                              const newFasilitas = [...(editMuseumInfo?.fasilitas || [])];
                              newFasilitas[index] = e.target.value;
                              setEditMuseumInfo({...editMuseumInfo, fasilitas: newFasilitas});
                            }}
                            placeholder={`Fasilitas ${index + 1}...`}
                            className="flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => {
                              const newFasilitas = (editMuseumInfo?.fasilitas || []).filter((_, i) => i !== index);
                              setEditMuseumInfo({...editMuseumInfo, fasilitas: newFasilitas});
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <Input
                          value={newFasilitas}
                          onChange={(e) => setNewFasilitas(e.target.value)}
                          placeholder="Tambah fasilitas baru..."
                        />
                        <Button
                          onClick={() => {
                            if (newFasilitas.trim()) {
                              setEditMuseumInfo({
                                ...editMuseumInfo, 
                                fasilitas: [...(editMuseumInfo?.fasilitas || []), newFasilitas]
                              });
                              setNewFasilitas('');
                            }
                          }}
                          className="bg-orange-600 hover:bg-orange-700 text-white"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setEditMuseumInfo(museumInfo)}
                  >
                    Reset
                  </Button>
                  <Button
                    className="bg-yellow-600 hover:bg-yellow-700 text-black"
                    onClick={() => {
                      // Ensure nested objects exist
                      const dataToSave = {
                        ...editMuseumInfo,
                        jam_operasional: editMuseumInfo.jam_operasional || { senin_jumat: '', sabtu_minggu: '' },
                        lokasi: editMuseumInfo.lokasi || { alamat: '', kota: '', provinsi: '' },
                        kontak: editMuseumInfo.kontak || { telepon: '', email: '', website: '' },
                        misi: editMuseumInfo.misi || [],
                        fasilitas: editMuseumInfo.fasilitas || []
                      };
                      
                      updateMuseumInfo(dataToSave);
                      
                      toast.success('✅ Informasi museum berhasil diperbarui!', {
                        description: 'Perubahan telah tersimpan dan akan terlihat di halaman Tentang Museum'
                      });
                    }}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Simpan Perubahan
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories" className="mt-6 space-y-6">
            <Card className="border-yellow-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Kelola Kategori Koleksi</CardTitle>
                    <CardDescription>Tambah, edit, dan hapus kategori museum</CardDescription>
                  </div>
                  <Dialog open={isAddingCategory} onOpenChange={setIsAddingCategory}>
                    <DialogTrigger asChild>
                      <Button className="bg-yellow-600 hover:bg-yellow-700 text-black">
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Kategori
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-xl">
                      <DialogHeader>
                        <DialogTitle>Tambah Kategori Baru</DialogTitle>
                        <DialogDescription>
                          Isi form di bawah untuk menambahkan kategori baru
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="kategori-nama">Nama Kategori *</Label>
                          <Input
                            id="kategori-nama"
                            value={newCategory.nama_kategori}
                            onChange={(e) => setNewCategory({...newCategory, nama_kategori: e.target.value})}
                            placeholder="Contoh: Artefak Sejarah"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="kategori-deskripsi">Deskripsi *</Label>
                          <Textarea
                            id="kategori-deskripsi"
                            value={newCategory.deskripsi_kategori}
                            onChange={(e) => setNewCategory({...newCategory, deskripsi_kategori: e.target.value})}
                            placeholder="Deskripsi kategori..."
                            rows={3}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="klasifikasi-standar">Klasifikasi Standar Museum Indonesia</Label>
                          <Select 
                            value={newCategory.klasifikasi_standar} 
                            onValueChange={(value) => setNewCategory({...newCategory, klasifikasi_standar: value})}
                          >
                            <SelectTrigger id="klasifikasi-standar">
                              <SelectValue placeholder="Pilih klasifikasi standar..." />
                            </SelectTrigger>
                            <SelectContent>
                              {KLASIFIKASI_STANDAR.map((klasifikasi) => (
                                <SelectItem key={klasifikasi} value={klasifikasi}>
                                  {klasifikasi}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-gray-500">
                            Klasifikasi berdasarkan standar 12 kategori Museum Indonesia
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="ruang-museum">Ruang Penyimpanan Museum</Label>
                          <Select 
                            value={newCategory.ruang_museum} 
                            onValueChange={(value) => setNewCategory({...newCategory, ruang_museum: value})}
                          >
                            <SelectTrigger id="ruang-museum">
                              <SelectValue placeholder="Pilih ruang museum..." />
                            </SelectTrigger>
                            <SelectContent>
                              {RUANG_MUSEUM.map((ruang) => (
                                <SelectItem key={ruang} value={ruang}>
                                  {ruang}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-gray-500">
                            5 ruang khusus Museum Lambung Mangkurat
                          </p>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="kategori-gambar">Gambar Kategori (Opsional)</Label>
                          <div className="space-y-2">
                            <Input
                              id="kategori-gambar"
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, (base64) => 
                                setNewCategory({...newCategory, gambar_kategori: base64})
                              )}
                              className="cursor-pointer"
                            />
                            <p className="text-xs text-gray-500">
                              💡 Format: JPG, PNG, GIF, WebP | Maksimal: 2MB
                            </p>
                            {newCategory.gambar_kategori && (
                              <div className="mt-2 relative">
                                <ImageWithFallback
                                  src={newCategory.gambar_kategori}
                                  alt="Preview"
                                  className="w-full h-40 object-cover rounded-lg"
                                />
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="absolute top-2 right-2"
                                  onClick={() => setNewCategory({...newCategory, gambar_kategori: ''})}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddingCategory(false)}>
                          Batal
                        </Button>
                        <Button 
                          className="bg-yellow-600 hover:bg-yellow-700 text-black"
                          onClick={handleAddCategory}
                        >
                          <Save className="h-4 w-4 mr-2" />
                          Simpan Kategori
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categories.map((category) => (
                    <Card key={category.id} className="overflow-hidden border-gray-200 hover:border-yellow-400 transition-colors">
                      <div className="aspect-video bg-gray-100 relative">
                        <ImageWithFallback
                          src={category.gambar_kategori}
                          alt={category.nama_kategori}
                          className="w-full h-full object-cover"
                        />
                        <Badge className="absolute top-2 right-2 bg-green-500 text-white border-0 shadow-md">
                          ✓ {category.status === 'active' ? 'Aktif' : category.status}
                        </Badge>
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold mb-2 text-gray-900">{category.nama_kategori}</h3>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{category.deskripsi_kategori}</p>
                        
                        {/* Klasifikasi dan Ruang Museum */}
                        <div className="space-y-1 mb-3">
                          {category.klasifikasi_standar && (
                            <div className="flex items-center gap-1">
                              <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                                📚 {category.klasifikasi_standar}
                              </Badge>
                            </div>
                          )}
                          {category.ruang_museum && (
                            <div className="flex items-center gap-1">
                              <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
                                🏛️ {category.ruang_museum}
                              </Badge>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">{category.created_at}</span>
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="h-8 w-8 p-0"
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              className="h-8 w-8 p-0"
                              onClick={() => handleDeleteCategory(category.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {categories.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Belum ada kategori. Klik "Tambah Kategori" untuk mulai.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Collections Tab */}
          <TabsContent value="collections" className="mt-6 space-y-6">
            <Card className="border-yellow-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Kelola Koleksi Museum</CardTitle>
                    <CardDescription>Tambah, edit, dan hapus koleksi dengan foto dan detail</CardDescription>
                  </div>
                  <Dialog open={isAddingCollection} onOpenChange={setIsAddingCollection}>
                    <DialogTrigger asChild>
                      <Button className="bg-yellow-600 hover:bg-yellow-700 text-black">
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Koleksi
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Tambah Koleksi Baru</DialogTitle>
                        <DialogDescription>
                          Isi form di bawah untuk menambahkan koleksi museum. Field bertanda (*) wajib diisi.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        {/* Nama Koleksi */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-nama">Nama Koleksi *</Label>
                          <Input
                            id="koleksi-nama"
                            value={newCollection.nama_koleksi}
                            onChange={(e) => setNewCollection({...newCollection, nama_koleksi: e.target.value})}
                            placeholder="Contoh: Keris Banjar Kuno"
                          />
                        </div>

                        {/* Kategori */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-kategori">Kategori *</Label>
                          <Select 
                            value={newCollection.kategori_id} 
                            onValueChange={handleCategorySelect}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih kategori" />
                            </SelectTrigger>
                            <SelectContent>
                              {categories.map((category) => (
                                <SelectItem key={category.id} value={category.id.toString()}>
                                  <div className="flex flex-col">
                                    <span>{category.nama_kategori}</span>
                                    {(category.klasifikasi_standar || category.ruang_museum) && (
                                      <span className="text-xs text-gray-500">
                                        {category.klasifikasi_standar && `📚 ${category.klasifikasi_standar}`}
                                        {category.klasifikasi_standar && category.ruang_museum && ' • '}
                                        {category.ruang_museum && `🏛️ ${category.ruang_museum}`}
                                      </span>
                                    )}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Tahun Koleksi */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-tahun">Tahun Koleksi</Label>
                          <Input
                            id="koleksi-tahun"
                            type="number"
                            value={newCollection.tahun_koleksi}
                            onChange={(e) => setNewCollection({...newCollection, tahun_koleksi: e.target.value})}
                            placeholder="1650"
                          />
                        </div>

                        {/* Lokasi Display */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-lokasi">Lokasi Display</Label>
                          <Input
                            id="koleksi-lokasi"
                            value={newCollection.lokasi_display}
                            onChange={(e) => setNewCollection({...newCollection, lokasi_display: e.target.value})}
                            placeholder="Ruang Pameran Utama"
                          />
                        </div>

                        {/* Gambar Utama */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-gambar">Gambar Utama</Label>
                          <div className="space-y-2">
                            <Input
                              id="koleksi-gambar"
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleImageUpload(e, (base64) => 
                                setNewCollection({...newCollection, gambar_utama: base64})
                              )}
                              className="cursor-pointer"
                            />
                            <p className="text-xs text-gray-500">
                              Format: JPG, PNG, GIF, WebP | Maksimal: 2MB
                            </p>
                            {newCollection.gambar_utama && (
                              <div className="mt-2 relative">
                                <ImageWithFallback
                                  src={newCollection.gambar_utama}
                                  alt="Preview"
                                  className="w-full h-40 object-cover rounded-lg"
                                />
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="absolute top-2 right-2"
                                  onClick={() => setNewCollection({...newCollection, gambar_utama: ''})}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Deskripsi */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-deskripsi">Deskripsi</Label>
                          <Textarea
                            id="koleksi-deskripsi"
                            value={newCollection.deskripsi}
                            onChange={(e) => setNewCollection({...newCollection, deskripsi: e.target.value})}
                            placeholder="Deskripsi koleksi..."
                            rows={3}
                          />
                        </div>

                        {/* Nomor Inventaris */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-inventaris">Nomor Inventaris</Label>
                          <Input
                            id="koleksi-inventaris"
                            value={newCollection.nomor_inventaris}
                            onChange={(e) => setNewCollection({...newCollection, nomor_inventaris: e.target.value})}
                            placeholder="Contoh: INV-2024-001"
                          />
                        </div>

                        {/* Nomor Registrasi */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-registrasi">Nomor Registrasi</Label>
                          <Input
                            id="koleksi-registrasi"
                            value={newCollection.nomor_registrasi}
                            onChange={(e) => setNewCollection({...newCollection, nomor_registrasi: e.target.value})}
                            placeholder="Contoh: REG-2024-001"
                          />
                        </div>

                        {/* Asal Usul */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-asal">Asal Usul</Label>
                          <Input
                            id="koleksi-asal"
                            value={newCollection.asal_usul}
                            onChange={(e) => setNewCollection({...newCollection, asal_usul: e.target.value})}
                            placeholder="Contoh: Banjarmasin"
                          />
                        </div>

                        {/* Klasifikasi */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-klasifikasi">
                            Klasifikasi Standar Museum Indonesia
                            {newCollection.klasifikasi && (
                              <Badge className="ml-2 bg-green-100 text-green-700 border-green-300">
                                ✓ Otomatis terisi
                              </Badge>
                            )}
                          </Label>
                          <Select 
                            value={newCollection.klasifikasi} 
                            onValueChange={(value) => setNewCollection({...newCollection, klasifikasi: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih klasifikasi standar..." />
                            </SelectTrigger>
                            <SelectContent>
                              {KLASIFIKASI_STANDAR.map((klasifikasi) => (
                                <SelectItem key={klasifikasi} value={klasifikasi}>
                                  {klasifikasi}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-gray-500">
                            💡 Otomatis terisi berdasarkan kategori yang dipilih
                          </p>
                        </div>

                        {/* Ruang Penyimpanan */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-penyimpanan">
                            Ruang Penyimpanan Museum
                            {newCollection.ruang_penyimpanan && (
                              <Badge className="ml-2 bg-green-100 text-green-700 border-green-300">
                                ✓ Otomatis terisi
                              </Badge>
                            )}
                          </Label>
                          <Select 
                            value={newCollection.ruang_penyimpanan} 
                            onValueChange={(value) => setNewCollection({...newCollection, ruang_penyimpanan: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih ruang penyimpanan..." />
                            </SelectTrigger>
                            <SelectContent>
                              {RUANG_MUSEUM.map((ruang) => (
                                <SelectItem key={ruang} value={ruang}>
                                  {ruang}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <p className="text-xs text-gray-500">
                            💡 Otomatis terisi berdasarkan kategori yang dipilih
                          </p>
                        </div>

                        {/* Nilai Sejarah */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-sejarah">Nilai Sejarah</Label>
                          <Input
                            id="koleksi-sejarah"
                            value={newCollection.nilai_sejarah}
                            onChange={(e) => setNewCollection({...newCollection, nilai_sejarah: e.target.value})}
                            placeholder="Contoh: Budaya Banjar"
                          />
                        </div>

                        {/* Kondisi */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-kondisi">Kondisi</Label>
                          <Select 
                            value={newCollection.kondisi} 
                            onValueChange={(value) => setNewCollection({...newCollection, kondisi: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih kondisi" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Sangat Baik">Sangat Baik</SelectItem>
                              <SelectItem value="Baik">Baik</SelectItem>
                              <SelectItem value="Sedang">Sedang</SelectItem>
                              <SelectItem value="Buruk">Buruk</SelectItem>
                              <SelectItem value="Rusak">Rusak</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Cara Perolehan */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-perolehan">Cara Perolehan</Label>
                          <Select 
                            value={newCollection.cara_perolehan} 
                            onValueChange={(value) => setNewCollection({...newCollection, cara_perolehan: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih cara perolehan" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Hibah">Hibah</SelectItem>
                              <SelectItem value="Pembelian">Pembelian</SelectItem>
                              <SelectItem value="Temuan">Temuan</SelectItem>
                              <SelectItem value="Sitaan">Sitaan</SelectItem>
                              <SelectItem value="Titipan">Titipan</SelectItem>
                              <SelectItem value="Warisan">Warisan</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Bahan */}
                        <div className="space-y-2">
                          <Label htmlFor="koleksi-bahan">Bahan</Label>
                          <Input
                            id="koleksi-bahan"
                            value={newCollection.bahan}
                            onChange={(e) => setNewCollection({...newCollection, bahan: e.target.value})}
                            placeholder="Contoh: Logam, Kayu, Kain"
                          />
                        </div>
                      </div>
                      <DialogFooter className="gap-2">
                        <Button 
                          variant="outline" 
                          onClick={() => {
                            setIsAddingCollection(false);
                            // Reset form when canceling
                            setNewCollection({
                              kategori_id: '',
                              nama_koleksi: '',
                              deskripsi: '',
                              tahun_koleksi: '',
                              gambar_utama: '',
                              lokasi_display: '',
                              nomor_inventaris: '',
                              nomor_registrasi: '',
                              asal_usul: '',
                              ruang_penyimpanan: '',
                              klasifikasi: '',
                              nilai_sejarah: '',
                              kondisi: '',
                              cara_perolehan: '',
                              bahan: ''
                            });
                          }}
                        >
                          Batal
                        </Button>
                        <Button 
                          type="button"
                          className="bg-yellow-600 hover:bg-yellow-700 text-black font-semibold"
                          disabled={isSavingCollection}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            console.log('Simpan button clicked');
                            console.log('Current form data:', newCollection);
                            handleAddCollection();
                          }}
                        >
                          {isSavingCollection ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2" />
                              Menyimpan...
                            </>
                          ) : (
                            <>
                              <Save className="h-4 w-4 mr-2" />
                              Simpan Koleksi
                            </>
                          )}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="rounded-lg border border-gray-200 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-50">
                        <TableHead className="w-20">Gambar</TableHead>
                        <TableHead>Nama Koleksi</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Tahun</TableHead>
                        <TableHead>Lokasi</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-24">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {collections.map((collection) => (
                        <TableRow key={collection.id}>
                          <TableCell>
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
                              <ImageWithFallback
                                src={collection.gambar_utama}
                                alt={collection.nama_koleksi}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{collection.nama_koleksi}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="border-yellow-400 text-yellow-700">
                              {getCategoryName(collection.kategori_id)}
                            </Badge>
                          </TableCell>
                          <TableCell>{collection.tahun_koleksi}</TableCell>
                          <TableCell className="text-sm text-gray-600">{collection.lokasi_display}</TableCell>
                          <TableCell>
                            <Badge className="bg-green-100 text-green-700 border-0">
                              ✓ {collection.status === 'display' ? 'Dipamerkan' : collection.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              <Button 
                                size="sm" 
                                variant="outline"
                                className="h-8 w-8 p-0"
                                onClick={() => handleEditCollection(collection)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button 
                                size="sm" 
                                variant="destructive"
                                className="h-8 w-8 p-0"
                                onClick={() => handleDeleteCollection(collection.id)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {collections.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <Image className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Belum ada koleksi. Klik "Tambah Koleksi" untuk mulai.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Edit Collection Dialog */}
            <Dialog open={isEditingCollection} onOpenChange={(open) => {
              setIsEditingCollection(open);
              if (!open) {
                setEditingCollectionId(null);
                setNewCollection({
                  kategori_id: '',
                  nama_koleksi: '',
                  deskripsi: '',
                  tahun_koleksi: '',
                  gambar_utama: '',
                  lokasi_display: '',
                  nomor_inventaris: '',
                  nomor_registrasi: '',
                  asal_usul: '',
                  ruang_penyimpanan: '',
                  klasifikasi: '',
                  nilai_sejarah: '',
                  kondisi: '',
                  cara_perolehan: '',
                  bahan: ''
                });
              }
            }}>
              <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit Koleksi</DialogTitle>
                  <DialogDescription>
                    Perbarui informasi koleksi museum. Field bertanda (*) wajib diisi.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {/* Nama Koleksi */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-nama">Nama Koleksi *</Label>
                    <Input
                      id="edit-koleksi-nama"
                      value={newCollection.nama_koleksi}
                      onChange={(e) => setNewCollection({...newCollection, nama_koleksi: e.target.value})}
                      placeholder="Contoh: Keris Banjar Kuno"
                    />
                  </div>

                  {/* Kategori */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-kategori">Kategori *</Label>
                    <Select 
                      value={newCollection.kategori_id} 
                      onValueChange={(value) => setNewCollection({...newCollection, kategori_id: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.id} value={category.id.toString()}>
                            {category.nama_kategori}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Tahun Koleksi */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-tahun">Tahun Koleksi</Label>
                    <Input
                      id="edit-koleksi-tahun"
                      type="number"
                      value={newCollection.tahun_koleksi}
                      onChange={(e) => setNewCollection({...newCollection, tahun_koleksi: e.target.value})}
                      placeholder="1650"
                    />
                  </div>

                  {/* Lokasi Display */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-lokasi">Lokasi Display</Label>
                    <Input
                      id="edit-koleksi-lokasi"
                      value={newCollection.lokasi_display}
                      onChange={(e) => setNewCollection({...newCollection, lokasi_display: e.target.value})}
                      placeholder="Ruang Pameran Utama"
                    />
                  </div>

                  {/* Gambar Utama */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-gambar">Gambar Utama</Label>
                    <div className="space-y-2">
                      <Input
                        id="edit-koleksi-gambar"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e, (base64) => 
                          setNewCollection({...newCollection, gambar_utama: base64})
                        )}
                        className="cursor-pointer"
                      />
                      <p className="text-xs text-gray-500">
                        Format: JPG, PNG, GIF, WebP | Maksimal: 2MB
                      </p>
                      {newCollection.gambar_utama && (
                        <div className="mt-2 relative">
                          <ImageWithFallback
                            src={newCollection.gambar_utama}
                            alt="Preview"
                            className="w-full h-40 object-cover rounded-lg"
                          />
                          <Button
                            size="sm"
                            variant="destructive"
                            className="absolute top-2 right-2"
                            onClick={() => setNewCollection({...newCollection, gambar_utama: ''})}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Deskripsi */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-deskripsi">Deskripsi</Label>
                    <Textarea
                      id="edit-koleksi-deskripsi"
                      value={newCollection.deskripsi}
                      onChange={(e) => setNewCollection({...newCollection, deskripsi: e.target.value})}
                      placeholder="Deskripsi koleksi..."
                      rows={3}
                    />
                  </div>

                  {/* Nomor Inventaris */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-inventaris">Nomor Inventaris</Label>
                    <Input
                      id="edit-koleksi-inventaris"
                      value={newCollection.nomor_inventaris}
                      onChange={(e) => setNewCollection({...newCollection, nomor_inventaris: e.target.value})}
                      placeholder="Contoh: INV-2024-001"
                    />
                  </div>

                  {/* Nomor Registrasi */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-registrasi">Nomor Registrasi</Label>
                    <Input
                      id="edit-koleksi-registrasi"
                      value={newCollection.nomor_registrasi}
                      onChange={(e) => setNewCollection({...newCollection, nomor_registrasi: e.target.value})}
                      placeholder="Contoh: REG-2024-001"
                    />
                  </div>

                  {/* Asal Usul */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-asal">Asal Usul</Label>
                    <Input
                      id="edit-koleksi-asal"
                      value={newCollection.asal_usul}
                      onChange={(e) => setNewCollection({...newCollection, asal_usul: e.target.value})}
                      placeholder="Contoh: Banjarmasin"
                    />
                  </div>

                  {/* Ruang Penyimpanan */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-penyimpanan">Ruang Penyimpanan</Label>
                    <Input
                      id="edit-koleksi-penyimpanan"
                      value={newCollection.ruang_penyimpanan}
                      onChange={(e) => setNewCollection({...newCollection, ruang_penyimpanan: e.target.value})}
                      placeholder="Contoh: Ruang Pameran Utama"
                    />
                  </div>

                  {/* Klasifikasi */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-klasifikasi">Klasifikasi</Label>
                    <Select 
                      value={newCollection.klasifikasi} 
                      onValueChange={(value) => setNewCollection({...newCollection, klasifikasi: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih klasifikasi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Arkeologika">Arkeologika</SelectItem>
                        <SelectItem value="Biologika">Biologika</SelectItem>
                        <SelectItem value="Etnografika">Etnografika</SelectItem>
                        <SelectItem value="Filologika">Filologika</SelectItem>
                        <SelectItem value="Geologika">Geologika</SelectItem>
                        <SelectItem value="Heraldika">Heraldika</SelectItem>
                        <SelectItem value="Historika">Historika</SelectItem>
                        <SelectItem value="Keramalogika">Keramalogika</SelectItem>
                        <SelectItem value="Numismatika">Numismatika</SelectItem>
                        <SelectItem value="Seni Kria">Seni Kria</SelectItem>
                        <SelectItem value="Seni Rupa">Seni Rupa</SelectItem>
                        <SelectItem value="Teknologika">Teknologika</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Nilai Sejarah */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-sejarah">Nilai Sejarah</Label>
                    <Input
                      id="edit-koleksi-sejarah"
                      value={newCollection.nilai_sejarah}
                      onChange={(e) => setNewCollection({...newCollection, nilai_sejarah: e.target.value})}
                      placeholder="Contoh: Budaya Banjar"
                    />
                  </div>

                  {/* Kondisi */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-kondisi">Kondisi</Label>
                    <Select 
                      value={newCollection.kondisi} 
                      onValueChange={(value) => setNewCollection({...newCollection, kondisi: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kondisi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sangat Baik">Sangat Baik</SelectItem>
                        <SelectItem value="Baik">Baik</SelectItem>
                        <SelectItem value="Sedang">Sedang</SelectItem>
                        <SelectItem value="Buruk">Buruk</SelectItem>
                        <SelectItem value="Rusak">Rusak</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Cara Perolehan */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-perolehan">Cara Perolehan</Label>
                    <Select 
                      value={newCollection.cara_perolehan} 
                      onValueChange={(value) => setNewCollection({...newCollection, cara_perolehan: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih cara perolehan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Hibah">Hibah</SelectItem>
                        <SelectItem value="Pembelian">Pembelian</SelectItem>
                        <SelectItem value="Temuan">Temuan</SelectItem>
                        <SelectItem value="Sitaan">Sitaan</SelectItem>
                        <SelectItem value="Titipan">Titipan</SelectItem>
                        <SelectItem value="Warisan">Warisan</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Bahan */}
                  <div className="space-y-2">
                    <Label htmlFor="edit-koleksi-bahan">Bahan</Label>
                    <Input
                      id="edit-koleksi-bahan"
                      value={newCollection.bahan}
                      onChange={(e) => setNewCollection({...newCollection, bahan: e.target.value})}
                      placeholder="Contoh: Logam, Kayu, Kain"
                    />
                  </div>
                </div>
                <DialogFooter className="gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setIsEditingCollection(false);
                      setEditingCollectionId(null);
                      setNewCollection({
                        kategori_id: '',
                        nama_koleksi: '',
                        deskripsi: '',
                        tahun_koleksi: '',
                        gambar_utama: '',
                        lokasi_display: '',
                        nomor_inventaris: '',
                        nomor_registrasi: '',
                        asal_usul: '',
                        ruang_penyimpanan: '',
                        klasifikasi: '',
                        nilai_sejarah: '',
                        kondisi: '',
                        cara_perolehan: '',
                        bahan: ''
                      });
                    }}
                  >
                    Batal
                  </Button>
                  <Button 
                    type="button"
                    className="bg-yellow-600 hover:bg-yellow-700 text-black font-semibold"
                    disabled={isSavingCollection}
                    onClick={handleUpdateCollection}
                  >
                    {isSavingCollection ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2" />
                        Memperbarui...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Perbarui Koleksi
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Materials Tab */}
          <TabsContent value="materials" className="mt-6 space-y-6">
            <Card className="border-yellow-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Kelola Materi Edukasi</CardTitle>
                    <CardDescription>Kelola materi pembelajaran untuk pengunjung museum</CardDescription>
                  </div>
                  <Dialog open={isAddingMaterial} onOpenChange={setIsAddingMaterial}>
                    <DialogTrigger asChild>
                      <Button className="bg-yellow-600 hover:bg-yellow-700 text-black">
                        <Plus className="h-4 w-4 mr-2" />
                        Tambah Materi
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Tambah Materi Edukasi Baru</DialogTitle>
                        <DialogDescription>
                          Isi form di bawah untuk menambahkan materi pembelajaran
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="material-koleksi">Koleksi Terkait *</Label>
                          <Select 
                            value={newMaterial.collection_id} 
                            onValueChange={(value) => setNewMaterial({...newMaterial, collection_id: value})}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Pilih koleksi" />
                            </SelectTrigger>
                            <SelectContent>
                              {collections.map((collection) => (
                                <SelectItem key={collection.id} value={collection.id.toString()}>
                                  {collection.nama_koleksi}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="material-judul">Judul Materi *</Label>
                          <Input
                            id="material-judul"
                            value={newMaterial.judul}
                            onChange={(e) => setNewMaterial({...newMaterial, judul: e.target.value})}
                            placeholder="Contoh: Sejarah Keris Banjar"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="material-konten">Konten Materi *</Label>
                          <Textarea
                            id="material-konten"
                            value={newMaterial.konten}
                            onChange={(e) => setNewMaterial({...newMaterial, konten: e.target.value})}
                            placeholder="Deskripsi lengkap materi pembelajaran..."
                            rows={5}
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="material-tipe">Tipe Media</Label>
                            <Select 
                              value={newMaterial.tipe_media} 
                              onValueChange={(value) => setNewMaterial({...newMaterial, tipe_media: value})}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="video">Video</SelectItem>
                                <SelectItem value="image">Gambar</SelectItem>
                                <SelectItem value="audio">Audio</SelectItem>
                                <SelectItem value="interactive">Interaktif</SelectItem>
                                <SelectItem value="text">Teks</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="material-durasi">Durasi (menit)</Label>
                            <Input
                              id="material-durasi"
                              type="number"
                              value={newMaterial.durasi_estimasi}
                              onChange={(e) => setNewMaterial({...newMaterial, durasi_estimasi: e.target.value})}
                              placeholder="15"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="material-kesulitan">Tingkat Kesulitan</Label>
                            <Select 
                              value={newMaterial.tingkat_kesulitan} 
                              onValueChange={(value) => setNewMaterial({...newMaterial, tingkat_kesulitan: value})}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pemula">Pemula</SelectItem>
                                <SelectItem value="menengah">Menengah</SelectItem>
                                <SelectItem value="lanjut">Lanjut</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsAddingMaterial(false)}>
                          Batal
                        </Button>
                        <Button 
                          className="bg-yellow-600 hover:bg-yellow-700 text-black"
                          onClick={handleAddMaterial}
                        >
                          <Save className="h-4 w-4 mr-2" />
                          Simpan Materi
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {materials.map((material) => (
                    <Card key={material.id} className="border-gray-200 hover:border-yellow-400 transition-colors">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base mb-1">{material.judul}</CardTitle>
                            <CardDescription className="line-clamp-2 text-sm">
                              {material.konten}
                            </CardDescription>
                            <div className="mt-2 flex items-center gap-2">
                              <Badge variant="outline" className="text-xs border-yellow-400 text-yellow-700">
                                📚 {getCollectionName(material.collection_id)}
                              </Badge>
                              <Badge className={`text-xs ${material.status === 'published' ? 'bg-green-100 text-green-700 border-0' : 'bg-gray-100 text-gray-700 border-0'}`}>
                                {material.status === 'published' ? '✓ Dipublikasikan' : 'Draft'}
                              </Badge>
                            </div>
                          </div>
                          <Badge className={`text-xs flex-shrink-0 capitalize ${getMediaBadgeColor(material.tipe_media)}`}>
                            {material.tipe_media}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2 flex-wrap">
                            <Badge variant="outline" className="text-xs border-gray-300">
                              <Clock className="h-3 w-3 mr-1" />
                              {material.durasi_estimasi} menit
                            </Badge>
                            <Badge className={`text-xs capitalize ${getDifficultyBadgeColor(material.tingkat_kesulitan)}`}>
                              {material.tingkat_kesulitan}
                            </Badge>
                          </div>
                          <div className="flex gap-1">
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="h-8 w-8 p-0 hover:bg-yellow-50 hover:border-yellow-400"
                              onClick={() => handleEditMaterial(material)}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              className="h-8 w-8 p-0"
                              onClick={() => handleDeleteMaterial(material.id)}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {materials.length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Belum ada materi edukasi. Klik "Tambah Materi" untuk mulai.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Edit Material Dialog */}
            <Dialog open={isEditingMaterial} onOpenChange={(open) => {
              setIsEditingMaterial(open);
              if (!open) {
                setEditingMaterialId(null);
                setNewMaterial({
                  collection_id: '',
                  judul: '',
                  konten: '',
                  tipe_media: 'video',
                  durasi_estimasi: '',
                  tingkat_kesulitan: 'pemula'
                });
              }
            }}>
              <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit Materi Edukasi</DialogTitle>
                  <DialogDescription>
                    Perbarui informasi materi pembelajaran
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-material-koleksi">Koleksi Terkait *</Label>
                    <Select 
                      value={newMaterial.collection_id} 
                      onValueChange={(value) => setNewMaterial({...newMaterial, collection_id: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih koleksi" />
                      </SelectTrigger>
                      <SelectContent>
                        {collections.map((collection) => (
                          <SelectItem key={collection.id} value={collection.id.toString()}>
                            {collection.nama_koleksi}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-material-judul">Judul Materi *</Label>
                    <Input
                      id="edit-material-judul"
                      value={newMaterial.judul}
                      onChange={(e) => setNewMaterial({...newMaterial, judul: e.target.value})}
                      placeholder="Contoh: Sejarah Keris Banjar"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="edit-material-konten">Konten Materi *</Label>
                    <Textarea
                      id="edit-material-konten"
                      value={newMaterial.konten}
                      onChange={(e) => setNewMaterial({...newMaterial, konten: e.target.value})}
                      placeholder="Deskripsi lengkap materi pembelajaran..."
                      rows={5}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-material-tipe">Tipe Media</Label>
                      <Select 
                        value={newMaterial.tipe_media} 
                        onValueChange={(value) => setNewMaterial({...newMaterial, tipe_media: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="video">Video</SelectItem>
                          <SelectItem value="image">Gambar</SelectItem>
                          <SelectItem value="audio">Audio</SelectItem>
                          <SelectItem value="interactive">Interaktif</SelectItem>
                          <SelectItem value="text">Teks</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="edit-material-durasi">Durasi (menit)</Label>
                      <Input
                        id="edit-material-durasi"
                        type="number"
                        value={newMaterial.durasi_estimasi}
                        onChange={(e) => setNewMaterial({...newMaterial, durasi_estimasi: e.target.value})}
                        placeholder="15"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="edit-material-kesulitan">Tingkat Kesulitan</Label>
                      <Select 
                        value={newMaterial.tingkat_kesulitan} 
                        onValueChange={(value) => setNewMaterial({...newMaterial, tingkat_kesulitan: value})}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pemula">Pemula</SelectItem>
                          <SelectItem value="menengah">Menengah</SelectItem>
                          <SelectItem value="lanjut">Lanjut</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => {
                    setIsEditingMaterial(false);
                    setEditingMaterialId(null);
                    setNewMaterial({
                      collection_id: '',
                      judul: '',
                      konten: '',
                      tipe_media: 'video',
                      durasi_estimasi: '',
                      tingkat_kesulitan: 'pemula'
                    });
                  }}>
                    Batal
                  </Button>
                  <Button 
                    className="bg-yellow-600 hover:bg-yellow-700 text-black"
                    onClick={handleUpdateMaterial}
                  >
                    <Save className="h-4 w-4 mr-2" />
                    Perbarui Materi
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Comments Tab */}
          <TabsContent value="comments" className="mt-6">
            <Card className="border-blue-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="h-5 w-5 text-blue-600" />
                      Kelola Komentar Pengunjung
                    </CardTitle>
                    <CardDescription>
                      Kelola dan moderasi komentar dari pengunjung museum
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="text-lg px-4 py-2">
                    {comments.length} Total
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {/* Comment Statistics */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <Card className="bg-yellow-50 border-yellow-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Menunggu Moderasi</p>
                          <p className="text-2xl mt-1">
                            {comments.filter(c => c.status === 'pending').length}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                          <MessageCircle className="h-6 w-6 text-yellow-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Disetujui</p>
                          <p className="text-2xl mt-1">
                            {comments.filter(c => c.status === 'approved').length}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <ThumbsUp className="h-6 w-6 text-green-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-50 border-red-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">Ditolak</p>
                          <p className="text-2xl mt-1">
                            {comments.filter(c => c.status === 'rejected').length}
                          </p>
                        </div>
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                          <ThumbsDown className="h-6 w-6 text-red-600" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Comments List */}
                <div className="space-y-4">
                  {comments.length > 0 ? (
                    comments
                      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                      .map((comment) => {
                        const collection = collections.find(c => c.id === comment.collection_id);
                        return (
                          <Card 
                            key={comment.id} 
                            className={`${
                              comment.status === 'pending' 
                                ? 'border-yellow-200 bg-yellow-50' 
                                : comment.status === 'approved'
                                ? 'border-green-200 bg-green-50'
                                : 'border-red-200 bg-red-50'
                            }`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <p className="font-semibold text-gray-800">
                                      {comment.visitor_name}
                                    </p>
                                    <Badge 
                                      variant="outline"
                                      className={`text-xs ${
                                        comment.status === 'pending'
                                          ? 'bg-yellow-100 border-yellow-300 text-yellow-700'
                                          : comment.status === 'approved'
                                          ? 'bg-green-100 border-green-300 text-green-700'
                                          : 'bg-red-100 border-red-300 text-red-700'
                                      }`}
                                    >
                                      {comment.status === 'pending' ? 'Menunggu' : comment.status === 'approved' ? 'Disetujui' : 'Ditolak'}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-gray-500 mb-2">
                                    {new Date(comment.created_at).toLocaleDateString('id-ID', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric'
                                    })}
                                  </p>
                                  <p className="text-sm text-gray-600 mb-2">
                                    <span className="font-medium">Koleksi:</span> {collection?.nama_koleksi || 'Tidak diketahui'}
                                  </p>
                                  {comment.rating && (
                                    <div className="flex items-center gap-1 mb-2">
                                      {[...Array(comment.rating)].map((_, i) => (
                                        <Star 
                                          key={i} 
                                          className="h-4 w-4 fill-yellow-400 text-yellow-400" 
                                        />
                                      ))}
                                      <span className="text-xs text-gray-500 ml-1">
                                        ({comment.rating}/5)
                                      </span>
                                    </div>
                                  )}
                                  <p className="text-sm text-gray-700 bg-white p-3 rounded border mt-2">
                                    {comment.comment_text}
                                  </p>
                                </div>
                              </div>
                              
                              <div className="flex gap-2 mt-3">
                                {comment.status === 'pending' && (
                                  <>
                                    <Button
                                      size="sm"
                                      className="bg-green-600 hover:bg-green-700 text-white"
                                      onClick={() => {
                                        approveComment(comment.id);
                                        toast.success('✅ Komentar disetujui!');
                                      }}
                                    >
                                      <ThumbsUp className="h-4 w-4 mr-1" />
                                      Setujui
                                    </Button>
                                    <Button
                                      size="sm"
                                      className="bg-red-600 hover:bg-red-700 text-white"
                                      onClick={() => {
                                        rejectComment(comment.id);
                                        toast.success('❌ Komentar ditolak!');
                                      }}
                                    >
                                      <ThumbsDown className="h-4 w-4 mr-1" />
                                      Tolak
                                    </Button>
                                  </>
                                )}
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => {
                                    deleteComment(comment.id);
                                    toast.success('🗑️ Komentar dihapus!');
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Hapus
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>Belum ada komentar dari pengunjung.</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Knowledge Base Tab - AI Assistant Content Management */}
          <TabsContent value="knowledge-base" className="mt-6 space-y-6">
            <Card className="border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-yellow-600" />
                  Knowledge Base - Asisten AI
                </CardTitle>
                <CardDescription>
                  Kelola database pertanyaan dan jawaban untuk asisten virtual museum. 
                  Semakin lengkap data ini, semakin pintar AI dalam menjawab pertanyaan pengunjung.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* Add New KB Button */}
                  <Button
                    onClick={() => {
                      setIsAddingKB(true);
                      setNewKB({
                        pertanyaan: '',
                        jawaban: '',
                        kategori_kb: '',
                        tags: [],
                        is_active: true
                      });
                    }}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Tambah Q&A Baru
                  </Button>

                  {/* Stats */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <HelpCircle className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-800">{knowledgeBase.length}</p>
                          <p className="text-sm text-gray-600">Total Q&A</p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-800">
                            {knowledgeBase.filter(kb => kb.is_active).length}
                          </p>
                          <p className="text-sm text-gray-600">Aktif</p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <Lightbulb className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                          <p className="text-2xl font-bold text-gray-800">
                            {[...new Set(knowledgeBase.map(kb => kb.kategori_kb).filter(Boolean))].length}
                          </p>
                          <p className="text-sm text-gray-600">Kategori</p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Add/Edit Dialog */}
                  {(isAddingKB || isEditingKB) && (
                    <Card className="border-2 border-yellow-400 bg-yellow-50">
                      <CardHeader>
                        <CardTitle className="text-lg">
                          {isEditingKB ? 'Edit Q&A' : 'Tambah Q&A Baru'}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label>Pertanyaan *</Label>
                          <Textarea
                            value={newKB.pertanyaan}
                            onChange={(e) => setNewKB({ ...newKB, pertanyaan: e.target.value })}
                            placeholder="Contoh: Jam operasional museum apa?"
                            rows={2}
                            className="border-yellow-300 focus:border-yellow-500"
                          />
                        </div>

                        <div>
                          <Label>Jawaban *</Label>
                          <Textarea
                            value={newKB.jawaban}
                            onChange={(e) => setNewKB({ ...newKB, jawaban: e.target.value })}
                            placeholder="Contoh: Museum buka Senin-Jumat pukul 08.00-16.00 WITA. Tutup hari Sabtu dan Minggu."
                            rows={4}
                            className="border-yellow-300 focus:border-yellow-500"
                          />
                        </div>

                        <div>
                          <Label>Kategori (opsional)</Label>
                          <Input
                            value={newKB.kategori_kb}
                            onChange={(e) => setNewKB({ ...newKB, kategori_kb: e.target.value })}
                            placeholder="Contoh: Informasi Umum, Koleksi, Fasilitas, dll"
                            className="border-yellow-300 focus:border-yellow-500"
                          />
                        </div>

                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="kb-active"
                            checked={newKB.is_active}
                            onChange={(e) => setNewKB({ ...newKB, is_active: e.target.checked })}
                            className="w-4 h-4"
                          />
                          <Label htmlFor="kb-active" className="cursor-pointer">
                            Aktif (AI akan menggunakan Q&A ini)
                          </Label>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            onClick={() => {
                              if (!newKB.pertanyaan.trim() || !newKB.jawaban.trim()) {
                                toast.error('Pertanyaan dan jawaban harus diisi!');
                                return;
                              }

                              if (isEditingKB && editingKBId !== null) {
                                updateKnowledgeBase(editingKBId, newKB);
                                toast.success('Q&A berhasil diupdate!');
                                setIsEditingKB(false);
                                setEditingKBId(null);
                              } else {
                                addKnowledgeBase(newKB);
                                toast.success('Q&A berhasil ditambahkan!');
                                setIsAddingKB(false);
                              }

                              setNewKB({
                                pertanyaan: '',
                                jawaban: '',
                                kategori_kb: '',
                                tags: [],
                                is_active: true
                              });
                            }}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Save className="w-4 h-4 mr-2" />
                            {isEditingKB ? 'Update' : 'Simpan'}
                          </Button>
                          <Button
                            onClick={() => {
                              setIsAddingKB(false);
                              setIsEditingKB(false);
                              setEditingKBId(null);
                              setNewKB({
                                pertanyaan: '',
                                jawaban: '',
                                kategori_kb: '',
                                tags: [],
                                is_active: true
                              });
                            }}
                            variant="outline"
                            className="border-gray-300"
                          >
                            <X className="w-4 h-4 mr-2" />
                            Batal
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Knowledge Base List */}
                  <div className="space-y-3">
                    {knowledgeBase.length === 0 ? (
                      <Card className="border-dashed border-2 border-gray-300">
                        <CardContent className="py-12 text-center">
                          <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                          <p className="text-gray-600 mb-2">Belum ada data Knowledge Base</p>
                          <p className="text-sm text-gray-500">
                            Mulai tambahkan pertanyaan dan jawaban untuk melatih asisten AI Anda
                          </p>
                        </CardContent>
                      </Card>
                    ) : (
                      knowledgeBase.map((kb) => (
                        <Card 
                          key={kb.id} 
                          className={`border ${kb.is_active ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-gray-50'}`}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1 space-y-2">
                                <div className="flex items-start gap-2">
                                  <HelpCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                                  <div className="flex-1">
                                    <p className="font-semibold text-gray-800">{kb.pertanyaan}</p>
                                    {kb.kategori_kb && (
                                      <Badge variant="outline" className="mt-1 text-xs">
                                        {kb.kategori_kb}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <div className="flex items-start gap-2 ml-7">
                                  <Lightbulb className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                                  <p className="text-sm text-gray-700">{kb.jawaban}</p>
                                </div>
                                <div className="ml-7 flex items-center gap-4 text-xs text-gray-500">
                                  <span>ID: {kb.id}</span>
                                  {kb.usage_count !== undefined && (
                                    <span>Digunakan: {kb.usage_count}x</span>
                                  )}
                                  <span className={kb.is_active ? 'text-green-600 font-medium' : 'text-red-600'}>
                                    {kb.is_active ? '● Aktif' : '○ Nonaktif'}
                                  </span>
                                </div>
                              </div>
                              <div className="flex gap-2 flex-shrink-0">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    setNewKB({
                                      pertanyaan: kb.pertanyaan,
                                      jawaban: kb.jawaban,
                                      kategori_kb: kb.kategori_kb || '',
                                      tags: kb.tags || [],
                                      is_active: kb.is_active
                                    });
                                    setEditingKBId(kb.id);
                                    setIsEditingKB(true);
                                    setIsAddingKB(false);
                                  }}
                                  className="border-yellow-400 text-yellow-700 hover:bg-yellow-50"
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => {
                                    if (confirm('Hapus Q&A ini?')) {
                                      deleteKnowledgeBase(kb.id);
                                      toast.success('Q&A berhasil dihapus');
                                    }
                                  }}
                                  className="border-red-400 text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    )}
                  </div>

                  {/* Tips */}
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="pt-6">
                      <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                        <Lightbulb className="w-5 h-5" />
                        Tips Membuat Knowledge Base yang Efektif:
                      </h4>
                      <ul className="text-sm text-blue-800 space-y-1 ml-7">
                        <li>• Tulis pertanyaan seperti yang mungkin ditanyakan pengunjung</li>
                        <li>• Berikan jawaban yang lengkap, jelas, dan informatif</li>
                        <li>• Gunakan bahasa yang ramah dan mudah dipahami</li>
                        <li>• Kelompokkan Q&A berdasarkan kategori untuk organisasi yang lebih baik</li>
                        <li>• Update secara berkala sesuai dengan pertanyaan yang sering muncul</li>
                        <li>• Nonaktifkan Q&A yang sudah tidak relevan tanpa menghapusnya</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visitors Tab */}
          <TabsContent value="visitors" className="mt-6">
            <VisitorList />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
