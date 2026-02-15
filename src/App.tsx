import React, { useState, useEffect } from 'react';
import './utils/consoleFilter'; // Suppress noisy API errors
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Progress } from './components/ui/progress';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { ImageWithFallback } from './components/figma/ImageWithFallback';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './components/ui/dialog';
import { WelcomeForm } from './components/WelcomeForm';
import { InteractiveLearning } from './components/InteractiveLearning';
import { AdminPanel } from './components/AdminPanel';
import { CollectionDetail } from './components/CollectionDetail';
import { LeanIntelligentAssistant } from './components/LeanIntelligentAssistant';
import { AIAssistant } from './components/AIAssistant';
import { AISetup } from './components/AISetup';
import { MuseumDataProvider, useMuseumData } from './components/MuseumDataContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Toaster } from './components/ui/sonner';
import { safeLocalStorage } from './utils/localStorage';
import { 
  Home, 
  BookOpen, 
  Trophy, 
  User, 
  Search,
  MapPin,
  Clock,
  Star,
  ChevronRight,
  Play,
  Eye,
  Award,
  Heart,
  Menu,
  Bell,
  Users,
  Shield,
  ArrowLeft,
  LogOut,
  Bot,
  MessageCircle
} from 'lucide-react';

// Logo Museum - Imported from uploaded asset
import logoMuseum from 'figma:asset/f6f2b5ca6b25eaa3e6a1938f8bcf0bd348e615c4.png';

interface VisitorData {
  name: string;
  domicile: string;
  numberOfPeople: number;
  visitDate: string;
  visitTime: string;
}

function App() {
  const { 
    categories: museumCategories, 
    collections: museumCollections, 
    materials, 
    museumInfo,
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    incrementCollectionViews,
    toggleCollectionLike
  } = useMuseumData();

  // Safety check - ensure museumInfo exists
  if (!museumInfo || !museumInfo.nama_museum) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat data museum...</p>
        </div>
      </div>
    );
  }
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCollection, setSelectedCollection] = useState<any | null>(null);
  
  // Transform museum collections to match the format expected by the app
  const collections = React.useMemo(() => {
    if (!museumCollections || museumCollections.length === 0) {
      return [];
    }
    return museumCollections.map(col => {
      const category = museumCategories.find(c => c.id === col.kategori_id);
      return {
        id: col.id,
        title: col.nama_koleksi,
        category: category?.nama_kategori || 'Lainnya',
        classification: category?.nama_kategori || 'Lainnya',
        room: col.lokasi_display || 'Ruang Induk Atas',
        image: col.gambar_utama,
        year: col.tahun_koleksi ? String(col.tahun_koleksi) : 'Unknown',
        location: col.lokasi_display || 'Ruang Utama',
        likes: col.likes || 0,
        views: col.views || 0,
        description: col.deskripsi || '',
        nilai_sejarah: col.nilai_sejarah || '',
        klasifikasi: col.klasifikasi || '',
        bahan: col.bahan || '',
        kondisi: col.kondisi || '',
        asal_usul: col.asal_usul || '',
        cara_perolehan: col.cara_perolehan || '',
        nomor_inventaris: col.nomor_inventaris || '',
        nomor_registrasi: col.nomor_registrasi || '',
        ruang_penyimpanan: col.ruang_penyimpanan || ''
      };
    });
  }, [museumCollections, museumCategories]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [isAIMinimized, setIsAIMinimized] = useState(false);
  const [currentVisitor, setCurrentVisitor] = useState<VisitorData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClassification, setSelectedClassification] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string | null>(null);
  const [showAllRooms, setShowAllRooms] = useState(false);
  const [showAllClassifications, setShowAllClassifications] = useState(false);
  const [showAllCollections, setShowAllCollections] = useState(false);
  const [activeLearningModule, setActiveLearningModule] = useState<any | null>(null);
  const [learningScores, setLearningScores] = useState<Record<number, number>>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAboutMuseum, setShowAboutMuseum] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Check registration status on app load
  useEffect(() => {
    const checkRegistrationStatus = () => {
      const registered = safeLocalStorage.getItem('isVisitorRegistered') === 'true';
      const visitorData = safeLocalStorage.getItem('currentVisitor');
      const savedProgress = safeLocalStorage.getItem('learningProgress');
      
      if (registered && visitorData) {
        try {
          const visitor = JSON.parse(visitorData);
          setCurrentVisitor(visitor);
          setIsRegistered(true);
        } catch (error) {
          // If data is corrupted, reset registration
          safeLocalStorage.removeItem('isVisitorRegistered');
          safeLocalStorage.removeItem('currentVisitor');
          setIsRegistered(false);
        }
      } else {
        setIsRegistered(false);
      }

      // Load learning progress
      if (savedProgress) {
        try {
          const progress = JSON.parse(savedProgress);
          setLearningScores(progress);
        } catch (error) {
          console.error('Error loading learning progress:', error);
        }
      }

      // Check admin status
      const adminStatus = safeLocalStorage.getItem('isAdmin') === 'true';
      setIsAdmin(adminStatus);
      
      setIsLoading(false);
    };

    checkRegistrationStatus();
  }, []);

  const handleRegistrationComplete = (visitorData: VisitorData) => {
    setCurrentVisitor(visitorData);
    setIsRegistered(true);
  };

  const handleStartLearning = (moduleId: number) => {
    const module = learningModules.find(m => m.id === moduleId);
    if (module) {
      setActiveLearningModule(module);
    }
  };

  const handleCompleteLearning = (moduleId: number, score: number) => {
    setLearningScores({ ...learningScores, [moduleId]: score });
    setActiveLearningModule(null);
    setActiveTab('learning');
    
    // Save learning progress to localStorage
    const progressData = {
      ...learningScores,
      [moduleId]: score
    };
    safeLocalStorage.setItem('learningProgress', JSON.stringify(progressData));
  };

  // Direct admin access from welcome screen (hidden button)
  const handleDirectAdminAccess = () => {
    setIsAdmin(true);
    setIsRegistered(true);
    setActiveTab('admin'); // Open admin panel directly
    safeLocalStorage.setItem('isAdmin', 'true');
    
    // Create dummy visitor data for admin
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const visitDate = `${year}-${month}-${day}`;
    
    const adminVisitorData: VisitorData = {
      name: 'Administrator',
      domicile: 'Museum Lambung Mangkurat',
      numberOfPeople: 1,
      visitDate: visitDate,
      visitTime: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };
    
    setCurrentVisitor(adminVisitorData);
    safeLocalStorage.setItem('isVisitorRegistered', 'true');
    safeLocalStorage.setItem('currentVisitor', JSON.stringify(adminVisitorData));
  };

  const handleAdminLogout = () => {
    if (confirm('Apakah Anda yakin ingin logout dari mode administrator?')) {
      setIsAdmin(false);
      setIsRegistered(false);
      safeLocalStorage.removeItem('isAdmin');
      safeLocalStorage.removeItem('isVisitorRegistered');
      safeLocalStorage.removeItem('currentVisitor');
      setActiveTab('home');
    }
  };

  const handleVisitorLogout = () => {
    if (confirm('Apakah Anda yakin ingin keluar?\n\nData kunjungan dan progress pembelajaran Anda akan tetap tersimpan untuk kunjungan berikutnya.')) {
      // Just exit to welcome screen without clearing data
      setIsRegistered(false);
      setActiveTab('home');
      
      // Show success message
      setTimeout(() => {
        alert('👋 Terima kasih telah berkunjung!\n\nData Anda telah tersimpan. Sampai jumpa kembali di Museum Lambung Mangkurat.');
      }, 300);
    }
  };

  const museumRooms = [
    { 
      name: "Ruang Induk Atas", 
      icon: "", 
      count: collections.filter(c => c.room === "Ruang Induk Atas").length,
      color: "bg-blue-100 text-blue-800",
      description: "Ruang pameran utama lantai atas"
    },
    { 
      name: "Ruang Induk Bawah", 
      icon: "", 
      count: collections.filter(c => c.room === "Ruang Induk Bawah").length,
      color: "bg-green-100 text-green-800",
      description: "Ruang pameran utama lantai bawah"
    },
    { 
      name: "Ruang Temporer", 
      icon: "", 
      count: collections.filter(c => c.room === "Ruang Temporer").length,
      color: "bg-orange-100 text-orange-800",
      description: "Ruang pameran sementara"
    },
    { 
      name: "Ruang Kain", 
      icon: "", 
      count: collections.filter(c => c.room === "Ruang Kain").length,
      color: "bg-purple-100 text-purple-800",
      description: "Koleksi tekstil dan kain tradisional"
    },
    { 
      name: "Ruang Keramik", 
      icon: "", 
      count: collections.filter(c => c.room === "Ruang Keramik").length,
      color: "bg-amber-100 text-amber-800",
      description: "Koleksi keramik dan gerabah"
    }
  ];

  // Legacy categories for backward compatibility
  const categories = [
    { name: "Senjata", icon: "⚔️", count: 15, color: "bg-yellow-100 text-yellow-800" },
    { name: "Arsitektur", icon: "🏛️", count: 12, color: "bg-blue-100 text-blue-800" },
    { name: "Kerajinan", icon: "🎨", count: 28, color: "bg-green-100 text-green-800" },
    { name: "Pakaian", icon: "👘", count: 20, color: "bg-purple-100 text-purple-800" },
    { name: "Alat Musik", icon: "🎵", count: 8, color: "bg-red-100 text-red-800" },
    { name: "Perhiasan", icon: "💎", count: 18, color: "bg-pink-100 text-pink-800" }
  ];

  const museumClassifications = [
    { 
      name: "Arkeologika", 
      icon: "", 
      count: collections.filter(c => c.classification === "Arkeologika").length,
      color: "bg-amber-100 text-amber-800",
      description: "Benda arkeologi dan purbakala"
    },
    { 
      name: "Biologika", 
      icon: "", 
      count: 0,
      color: "bg-green-100 text-green-800",
      description: "Spesimen flora dan fauna"
    },
    { 
      name: "Etnografika", 
      icon: "", 
      count: collections.filter(c => c.classification === "Etnografika").length,
      color: "bg-blue-100 text-blue-800",
      description: "Budaya dan adat istiadat"
    },
    { 
      name: "Filologika", 
      icon: "", 
      count: collections.filter(c => c.classification === "Filologika").length,
      color: "bg-purple-100 text-purple-800",
      description: "Naskah dan manuskrip kuno"
    },
    { 
      name: "Geologika", 
      icon: "", 
      count: collections.filter(c => c.classification === "Geologika").length,
      color: "bg-gray-100 text-gray-800",
      description: "Mineral dan batuan"
    },
    { 
      name: "Heraldika", 
      icon: "", 
      count: 0,
      color: "bg-yellow-100 text-yellow-800",
      description: "Lambang dan insignia"
    },
    { 
      name: "Historika", 
      icon: "", 
      count: collections.filter(c => c.classification === "Historika").length,
      color: "bg-red-100 text-red-800",
      description: "Benda bersejarah"
    },
    { 
      name: "Keramalogika", 
      icon: "", 
      count: 0,
      color: "bg-orange-100 text-orange-800",
      description: "Keramik dan gerabah"
    },
    { 
      name: "Numismatika", 
      icon: "", 
      count: collections.filter(c => c.classification === "Numismatika").length,
      color: "bg-yellow-100 text-yellow-800",
      description: "Mata uang dan medali"
    },
    { 
      name: "Seni Kria", 
      icon: "", 
      count: collections.filter(c => c.classification === "Seni Kria").length,
      color: "bg-pink-100 text-pink-800",
      description: "Kerajinan tangan tradisional"
    },
    { 
      name: "Seni Rupa", 
      icon: "", 
      count: collections.filter(c => c.classification === "Seni Rupa").length,
      color: "bg-indigo-100 text-indigo-800",
      description: "Lukisan dan karya seni"
    },
    { 
      name: "Teknologika", 
      icon: "", 
      count: 0,
      color: "bg-slate-100 text-slate-800",
      description: "Alat dan teknologi tradisional"
    }
  ];

  // Learning modules akan diambil dari materials yang ditambahkan oleh admin
  // Ini akan dikonversi dari format materials ke format learning modules
  const learningModules = (materials || []).map(material => {
    const collection = museumCollections.find(col => col.id === material.collection_id);
    return {
      id: material.id,
      title: material.judul || 'Materi Pembelajaran',
      description: (material.konten || '').substring(0, 100) + '...',
      duration: `${material.durasi_estimasi || 0} menit`,
      difficulty: (material.tingkat_kesulitan || 'pemula').charAt(0).toUpperCase() + (material.tingkat_kesulitan || 'pemula').slice(1),
      progress: 0,
      image: collection?.gambar_utama || 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=300&h=200&fit=crop',
      content: {
        introduction: material.konten || '',
        sections: []
      }
    };
  });

  // Calculate real learning progress based on completed modules
  const completedModulesCount = Object.keys(learningScores).length;
  const totalModulesCount = learningModules.length;
  
  const learningProgress = {
    currentLevel: completedModulesCount === 0 ? "Pemula" : completedModulesCount === 1 ? "Eksploratur" : completedModulesCount === 2 ? "Penjelajah Aktif" : "Ahli Museum",
    xp: Object.values(learningScores || {}).reduce((sum, score) => sum + score, 0),
    nextLevelXp: (completedModulesCount + 1) * 100,
    completedLessons: completedModulesCount,
    totalLessons: totalModulesCount,
    badges: Object.entries(learningScores || {}).map(([id]) => {
      const module = learningModules.find(m => m.id === parseInt(id));
      return module?.title?.split(' ')[0] || 'Badge';
    })
  };

  const featuredLessons = (learningModules || []).map(module => ({
    id: module.id,
    title: module.title,
    duration: module.duration,
    difficulty: module.difficulty,
    progress: (learningScores || {})[module.id] !== undefined ? 100 : module.progress,
    image: module.image
  }));

  const renderHome = () => (
    <div className="space-y-6 pb-20">
      {/* Welcome Section with Visitor Name */}
      <div className="bg-gradient-to-br from-yellow-500 via-yellow-600 to-amber-600 text-black p-6 rounded-xl mx-4 mt-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Selamat Datang, {currentVisitor?.name?.split(' ')[0] || 'Pengunjung'}!</h2>
            <p className="text-yellow-900">Jelajahi warisan budaya Banjar</p>
            <div className="flex flex-col gap-1 mt-2">
              {currentVisitor?.domicile && (
                <p className="text-xs text-yellow-800 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {currentVisitor.domicile}
                </p>
              )}
              {currentVisitor?.numberOfPeople && currentVisitor.numberOfPeople > 1 && (
                <p className="text-xs text-yellow-800 flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Grup {currentVisitor.numberOfPeople} orang
                </p>
              )}
            </div>
          </div>
          <div className="w-16 h-16 bg-black/10 rounded-full flex items-center justify-center">
            <BookOpen className="h-8 w-8 text-black" />
          </div>
        </div>
        {learningProgress.completedLessons > 0 && (
          <div className="bg-black/10 rounded-lg p-3">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-black font-medium">Progress Pembelajaran</span>
              <span className="text-black font-medium">
                {Math.round((learningProgress.completedLessons / learningProgress.totalLessons) * 100)}%
              </span>
            </div>
            <Progress 
              value={(learningProgress.completedLessons / learningProgress.totalLessons) * 100} 
              className="h-2 bg-black/20"
            />
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className={`grid gap-4 px-4 ${learningProgress.completedLessons > 0 ? 'grid-cols-3' : 'grid-cols-1'}`}>
        <Card className="p-4 text-center bg-gradient-to-b from-yellow-50 to-yellow-100 border-yellow-200">
          <div className="text-sm text-yellow-600">Koleksi Tersedia</div>
          <div className="text-2xl font-bold text-yellow-700">{collections.length}</div>
        </Card>
        {learningProgress.completedLessons > 0 && (
          <>
            <Card className="p-4 text-center bg-gradient-to-b from-green-50 to-green-100 border-green-200">
              <div className="text-sm text-green-600">Selesai</div>
              <div className="text-2xl font-bold text-green-700">{learningProgress.completedLessons}</div>
            </Card>
            <Card className="p-4 text-center bg-gradient-to-b from-blue-50 to-blue-100 border-blue-200">
              <div className="text-sm text-blue-600">Badge</div>
              <div className="text-2xl font-bold text-blue-700">{learningProgress.badges.length}</div>
            </Card>
          </>
        )}
      </div>

      {/* Categories */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Ruang Museum</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {showAllRooms ? `Menampilkan semua ${museumRooms.length} ruang` : `Menampilkan ${Math.min(6, museumRooms.length)} dari ${museumRooms.length} ruang`}
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-yellow-600 hover:text-yellow-700"
            onClick={() => setShowAllRooms(!showAllRooms)}
          >
            {showAllRooms ? 'Lihat Sedikit' : 'Lihat Semua'} <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {(showAllRooms ? museumRooms : museumRooms.slice(0, 6)).map((room, index) => (
            <Card 
              key={index} 
              className={`p-3 text-center cursor-pointer hover:shadow-md transition-all hover:scale-105 border-gray-200 animate-in fade-in duration-300 ${
                selectedRoom === room.name ? 'ring-2 ring-yellow-500 bg-yellow-50' : ''
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => {
                setSelectedRoom(room.name);
                setActiveTab('collections');
              }}
            >
              <div className="text-2xl mb-2">{room.icon}</div>
              <div className="text-xs font-medium text-gray-700">{room.name}</div>
              <Badge variant="secondary" className="text-xs mt-1 bg-yellow-100 text-yellow-800">{room.count}</Badge>
            </Card>
          ))}
        </div>
        {showAllRooms && museumRooms.length > 6 && (
          <div className="mt-4 text-center">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowAllRooms(false)}
              className="text-gray-600"
            >
              Tampilkan Lebih Sedikit
            </Button>
          </div>
        )}
      </div>

      {/* Classifications */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Klasifikasi Museum</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {showAllClassifications ? `Menampilkan semua ${museumClassifications.length} klasifikasi` : `Menampilkan ${Math.min(6, museumClassifications.length)} dari ${museumClassifications.length} klasifikasi`}
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-yellow-600 hover:text-yellow-700"
            onClick={() => setShowAllClassifications(!showAllClassifications)}
          >
            {showAllClassifications ? 'Lihat Sedikit' : 'Lihat Semua'} <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {(showAllClassifications ? museumClassifications : museumClassifications.slice(0, 6)).map((classification, index) => (
            <Card 
              key={index} 
              className={`p-3 text-center cursor-pointer hover:shadow-md transition-all hover:scale-105 border-gray-200 animate-in fade-in duration-300 ${
                selectedClassification === classification.name ? 'ring-2 ring-blue-500 bg-blue-50' : ''
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => {
                setSelectedClassification(classification.name);
                setActiveTab('collections');
              }}
            >
              <div className="text-2xl mb-2">{classification.icon}</div>
              <div className="text-xs font-medium text-gray-700">{classification.name}</div>
              <Badge variant="secondary" className="text-xs mt-1 bg-yellow-100 text-yellow-800">{classification.count}</Badge>
            </Card>
          ))}
        </div>
        {showAllClassifications && museumClassifications.length > 6 && (
          <div className="mt-4 text-center">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowAllClassifications(false)}
              className="text-gray-600"
            >
              Tampilkan Lebih Sedikit
            </Button>
          </div>
        )}
      </div>

      {/* Dynamic Categories from Admin */}
      {museumCategories && museumCategories.length > 0 && (
        <div className="px-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-800">Kategori Koleksi</h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Kategori yang dikelola admin
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {museumCategories.slice(0, 4).map((category) => (
              <Card 
                key={category.id} 
                className="overflow-hidden cursor-pointer hover:shadow-md transition-all hover:scale-105 border-yellow-200"
                onClick={() => setActiveTab('collections')}
              >
                <div className="aspect-video bg-cover bg-center relative">
                  <ImageWithFallback
                    src={category.gambar_kategori}
                    alt={category.nama_kategori}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                    <h4 className="font-semibold text-sm">{category.nama_kategori}</h4>
                    <p className="text-xs opacity-90 mt-1 line-clamp-2">{category.deskripsi_kategori}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Featured Collections */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Koleksi Unggulan</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Menampilkan {Math.min(2, collections.length)} dari {collections.length} koleksi
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-yellow-600 hover:text-yellow-700"
            onClick={() => {
              setSearchQuery('');
              setSelectedRoom(null);
              setSelectedClassification(null);
              setActiveTab('collections');
            }}
          >
            Lihat Semua <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
        <div className="space-y-4">
          {(showAllCollections ? collections : collections.slice(0, 2)).map((item) => (
            <Card 
              key={item.id} 
              className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => {
                incrementCollectionViews(item.id);
                setSelectedCollection(item);
              }}
            >
              <div className="flex">
                <div className="w-24 h-24 bg-cover bg-center flex-shrink-0">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-semibold text-sm text-gray-800 line-clamp-2">{item.title}</h4>
                      <p className="text-xs text-yellow-600 mt-1">{item.category}</p>
                    </div>
                    <Heart className="h-4 w-4 text-gray-400" />
                  </div>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {item.year}
                    </div>
                    <div className="flex items-center gap-1">
                      <Eye className="h-3 w-3" />
                      {item.views}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Learning Progress */}
      <div className="px-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Pembelajaran Terbaru</h3>
        <div className="space-y-3">
          {featuredLessons.map((lesson) => (
            <Card key={lesson.id} className="overflow-hidden">
              <div className="flex">
                <div className="w-20 h-20 bg-cover bg-center flex-shrink-0">
                  <ImageWithFallback
                    src={lesson.image}
                    alt={lesson.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 p-3">
                  <h4 className="font-semibold text-sm text-gray-800 mb-1">{lesson.title}</h4>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                    <Clock className="h-3 w-3" />
                    <span>{lesson.duration}</span>
                    <Badge variant="outline" className="text-xs">{lesson.difficulty}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={lesson.progress} className="flex-1 h-1" />
                    <span className="text-xs text-gray-500">{lesson.progress}%</span>
                  </div>
                </div>
                <div className="flex items-center pr-3">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-yellow-600 hover:text-yellow-700"
                    onClick={() => handleStartLearning(lesson.id)}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  const renderCollections = () => {
    // Filter collections based on search query, selected room, and selected classification
    const filteredCollections = collections.filter(item => {
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.classification.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.room.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRoom = !selectedRoom || item.room === selectedRoom;
      const matchesClassification = !selectedClassification || item.classification === selectedClassification;
      
      return matchesSearch && matchesRoom && matchesClassification;
    });

    return (
      <div className="space-y-4 pb-20">
        {/* Search Bar */}
        <div className="sticky top-0 bg-white z-10 p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Cari koleksi museum..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-gray-50 border-gray-200"
            />
          </div>
        </div>

        {/* Museum Rooms Filters */}
        <div className="px-4">
          <div className="mb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Ruang Museum</h3>
            <p className="text-xs text-gray-500 mb-3">Filter berdasarkan ruang di museum</p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button 
              variant={selectedRoom === null ? "default" : "outline"} 
              size="sm" 
              className={`whitespace-nowrap ${selectedRoom === null ? 'bg-yellow-600 hover:bg-yellow-700 text-black' : 'border-gray-300'}`}
              onClick={() => setSelectedRoom(null)}
            >
              Semua ({collections.length})
            </Button>
            {museumRooms
              .filter(room => room.count > 0)
              .map((room, index) => (
                <Button 
                  key={index} 
                  variant={selectedRoom === room.name ? "default" : "outline"} 
                  size="sm" 
                  className={`whitespace-nowrap flex items-center gap-1 ${
                    selectedRoom === room.name 
                      ? 'bg-yellow-600 hover:bg-yellow-700 text-black' 
                      : 'border-gray-300'
                  }`}
                  onClick={() => setSelectedRoom(
                    selectedRoom === room.name ? null : room.name
                  )}
                >
                  <span>{room.name}</span>
                  <Badge variant="secondary" className="text-xs ml-1 bg-gray-100 text-gray-700">
                    {room.count}
                  </Badge>
                </Button>
              ))
            }
          </div>
        </div>

        {/* Museum Classification Filters */}
        <div className="px-4">
          <div className="mb-3">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Klasifikasi Museum</h3>
            <p className="text-xs text-gray-500 mb-3">Sistem klasifikasi standar museum Indonesia</p>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button 
              variant={selectedClassification === null ? "default" : "outline"} 
              size="sm" 
              className={`whitespace-nowrap ${selectedClassification === null ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'border-gray-300'}`}
              onClick={() => setSelectedClassification(null)}
            >
              Semua
            </Button>
            {museumClassifications
              .filter(classification => classification.count > 0)
              .map((classification, index) => (
                <Button 
                  key={index} 
                  variant={selectedClassification === classification.name ? "default" : "outline"} 
                  size="sm" 
                  className={`whitespace-nowrap flex items-center gap-1 ${
                    selectedClassification === classification.name 
                      ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                      : 'border-gray-300'
                  }`}
                  onClick={() => setSelectedClassification(
                    selectedClassification === classification.name ? null : classification.name
                  )}
                >
                  <span>{classification.name}</span>
                  <Badge variant="secondary" className="text-xs ml-1 bg-gray-100 text-gray-700">
                    {classification.count}
                  </Badge>
                </Button>
              ))
            }
          </div>
        </div>

        {/* Results Summary */}
        <div className="px-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">
                Menampilkan {filteredCollections.length} dari {collections.length} koleksi
                {selectedRoom && (
                  <span className="ml-1 text-yellow-700">
                    · {selectedRoom}
                  </span>
                )}
                {selectedClassification && (
                  <span className="ml-1 text-blue-700">
                    · {selectedClassification}
                  </span>
                )}
              </p>
            </div>
            {(searchQuery || selectedRoom || selectedClassification) && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setSearchQuery('');
                  setSelectedRoom(null);
                  setSelectedClassification(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                Bersihkan Filter
              </Button>
            )}
          </div>
        </div>

        {/* Collections Grid */}
        <div className="px-4">
          <div className="grid grid-cols-1 gap-4">
            {filteredCollections.length > 0 ? (
              filteredCollections.map((item) => {
                const roomData = museumRooms.find(r => r.name === item.room);
                const classificationData = museumClassifications.find(c => c.name === item.classification);
                return (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div 
                      className="aspect-video bg-cover bg-center relative cursor-pointer"
                      onClick={() => {
                        incrementCollectionViews(item.id);
                        setSelectedCollection(item);
                      }}
                    >
                      <ImageWithFallback
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2">
                        <Badge className={`${roomData?.color} border-0`}>
                          {roomData?.icon} {item.room}
                        </Badge>
                      </div>
                      <div className="absolute top-2 right-2">
                        <Badge className={`${classificationData?.color} border-0`}>
                          {classificationData?.icon} {item.classification}
                        </Badge>
                      </div>
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="bg-black/50 backdrop-blur-sm rounded-lg p-2 text-white">
                          <h3 className="font-semibold text-sm">{item.title}</h3>
                          <p className="text-xs text-gray-200 mt-1 line-clamp-2">{item.description}</p>
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="h-4 w-4" />
                          <span>{item.year}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span>{item.location}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Heart className="h-4 w-4" />
                            {item.likes}
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {item.views}
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          className="bg-yellow-600 hover:bg-yellow-700 text-black"
                          onClick={() => {
                            // Increment views when opening collection detail
                            incrementCollectionViews(item.id);
                            setSelectedCollection(item);
                          }}
                        >
                          <BookOpen className="h-4 w-4 mr-1" />
                          Baca Koleksi
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <Search className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-800 mb-2">Tidak Ada Hasil</h3>
                <p className="text-gray-500 mb-4">
                  Tidak ditemukan koleksi yang sesuai dengan pencarian Anda.
                </p>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedRoom(null);
                    setSelectedClassification(null);
                  }}
                >
                  Bersihkan Filter
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderLearning = () => (
    <div className="space-y-6 pb-20">
      {/* Header - Different for first time vs progress */}
      {learningProgress.completedLessons > 0 ? (
        <>
          {/* Progress Header */}
          <div className="bg-gradient-to-br from-green-600 via-emerald-600 to-teal-700 text-white p-6 rounded-xl mx-4 mt-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold">{learningProgress.currentLevel}</h2>
                <p className="text-green-100">XP: {learningProgress.xp}/{learningProgress.nextLevelXp}</p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Trophy className="h-8 w-8" />
              </div>
            </div>
            <Progress 
              value={(learningProgress.xp / learningProgress.nextLevelXp) * 100} 
              className="h-3 bg-white/30"
            />
          </div>

          {/* Badges */}
          <div className="px-4">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Badge Pencapaian</h3>
            <div className="grid grid-cols-3 gap-3">
              {learningProgress.badges.map((badge, index) => (
                <Card key={index} className="p-3 text-center bg-gradient-to-b from-yellow-50 to-yellow-100 border-yellow-200">
                  <Award className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <div className="text-xs font-medium text-yellow-800">{badge}</div>
                </Card>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* Welcome Header for first time */
        <div className="bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 text-white p-6 rounded-xl mx-4 mt-4">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
              <BookOpen className="h-7 w-7" />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold">Mulai Petualangan Belajar</h2>
              <p className="text-blue-100 text-sm mt-0.5">Jelajahi {learningModules.length} modul pembelajaran interaktif</p>
            </div>
          </div>
          <div className="bg-white/10 rounded-lg p-3 mt-3">
            <p className="text-sm text-white/90">
              🎯 Selesaikan modul untuk mendapat XP dan badge khusus!
            </p>
          </div>
        </div>
      )}

      {/* Learning Modules */}
      <div className="px-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Modul Pembelajaran</h3>
        {featuredLessons.length > 0 ? (
          <div className="space-y-4">
            {featuredLessons.map((lesson) => {
              const isCompleted = learningScores[lesson.id] !== undefined;
              return (
                <Card key={lesson.id} className={`overflow-hidden ${isCompleted ? 'border-green-300 bg-green-50/30' : ''}`}>
                  <div className="flex">
                    <div className="w-24 h-24 bg-cover bg-center flex-shrink-0 relative">
                      <ImageWithFallback
                        src={lesson.image}
                        alt={lesson.title}
                        className="w-full h-full object-cover"
                      />
                      {isCompleted && (
                        <div className="absolute inset-0 bg-green-600/20 flex items-center justify-center">
                          <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                            <Award className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-gray-800">{lesson.title}</h4>
                        {isCompleted && (
                          <Badge className="bg-green-600 text-white">
                            Selesai
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-500 mb-3">
                        <Clock className="h-4 w-4" />
                        <span>{lesson.duration}</span>
                        <Badge variant="outline" className="text-xs">{lesson.difficulty}</Badge>
                        {isCompleted && (
                          <Badge variant="outline" className="text-xs bg-yellow-100 text-yellow-800 border-yellow-300">
                            {learningScores[lesson.id]}% skor
                          </Badge>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{lesson.progress}%</span>
                        </div>
                        <Progress 
                          value={lesson.progress} 
                          className={`h-2 ${isCompleted ? 'bg-green-200' : ''}`}
                        />
                      </div>
                    </div>
                    <div className="flex items-center pr-4">
                      <Button 
                        className={isCompleted ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}
                        onClick={() => handleStartLearning(lesson.id)}
                      >
                        {isCompleted ? 'Ulangi' : lesson.progress > 0 ? "Lanjutkan" : "Mulai"}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-8 text-center border-dashed">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h4 className="font-semibold text-gray-700 mb-2">Belum Ada Materi Pembelajaran</h4>
            <p className="text-sm text-gray-500 mb-4">
              Admin belum menambahkan materi pembelajaran. Silakan hubungi administrator untuk menambahkan konten edukasi.
            </p>
            <Badge variant="outline" className="text-xs">
              Materi akan muncul di sini setelah ditambahkan
            </Badge>
          </Card>
        )}
      </div>
    </div>
  );

  const renderAboutMuseum = () => (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-br from-yellow-500 via-yellow-600 to-amber-600 text-black p-6">
        <Button 
          variant="ghost" 
          onClick={() => setShowAboutMuseum(false)}
          className="mb-4 text-black hover:bg-black/10"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Kembali
        </Button>
        <h1 className="text-2xl font-bold mb-2">Tentang Museum</h1>
        <p className="text-yellow-900">Museum Lambung Mangkurat</p>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Hero Image */}
        <Card className="overflow-hidden">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1565452447961-57f0e4d96512?w=800&h=400&fit=crop"
            alt="Museum Lambung Mangkurat"
            className="w-full h-48 object-cover"
          />
        </Card>

        {/* Introduction */}
        <Card>
          <CardHeader>
            <CardTitle>Selamat Datang di {museumInfo.nama_museum}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-700 leading-relaxed">
              {museumInfo.deskripsi_lengkap}
            </p>
            <p className="text-gray-700 leading-relaxed">
              {museumInfo.sejarah}
            </p>
          </CardContent>
        </Card>

        {/* Visi & Misi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              Visi & Misi
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Visi</h4>
              <p className="text-gray-700 leading-relaxed">
                {museumInfo.visi}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 mb-2">Misi</h4>
              <ul className="space-y-2 text-gray-700">
                {museumInfo.misi.map((misi, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-yellow-600 rounded-full mt-2 flex-shrink-0"></div>
                    <span>{misi}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Ruang Museum */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-yellow-600" />
              Ruang Pameran Museum
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-1">Ruang Induk Atas</h4>
                <p className="text-sm text-yellow-700">
                  Menampilkan koleksi utama sejarah Kerajaan Banjar dan tokoh-tokoh penting
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-1">Ruang Induk Bawah</h4>
                <p className="text-sm text-yellow-700">
                  Koleksi peralatan tradisional dan kehidupan sehari-hari masyarakat Banjar
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-1">Ruang Temporer</h4>
                <p className="text-sm text-yellow-700">
                  Ruang pameran khusus yang berganti tema secara periodik
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-1">Ruang Kain</h4>
                <p className="text-sm text-yellow-700">
                  Koleksi kain tradisional dan tekstil khas Kalimantan Selatan
                </p>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-1">Ruang Keramik</h4>
                <p className="text-sm text-yellow-700">
                  Koleksi keramik antik dan tembikar tradisional dari berbagai periode
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Koleksi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-yellow-600" />
              Koleksi Museum
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center p-4 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-lg">
                <div className="text-3xl font-bold text-yellow-600 mb-1">{collections.length}+</div>
                <div className="text-sm text-gray-600">Total Koleksi</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-1">{museumCategories.length}</div>
                <div className="text-sm text-gray-600">Kategori</div>
              </div>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              Museum ini menyimpan berbagai koleksi berharga termasuk artefak bersejarah, 
              senjata tradisional, tekstil, keramik, dan benda-benda etnografi yang mencerminkan 
              kekayaan budaya Kalimantan Selatan.
            </p>
          </CardContent>
        </Card>

        {/* Informasi Kunjungan */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-600" />
              Informasi Kunjungan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <Clock className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <div className="font-medium text-gray-800">Jam Operasional</div>
                <div className="text-sm text-gray-600">Senin - Jumat: {museumInfo.jam_operasional?.senin_jumat || '-'}</div>
                <div className="text-sm text-gray-600">Sabtu - Minggu: {museumInfo.jam_operasional?.sabtu_minggu || '-'}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <div className="font-medium text-gray-800">Lokasi</div>
                <div className="text-sm text-gray-600">
                  {museumInfo?.lokasi?.alamat || '-'}, {museumInfo?.lokasi?.kota || '-'}, {museumInfo?.lokasi?.provinsi || '-'}
                </div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Trophy className="h-5 w-5 text-gray-400 mt-0.5" />
              <div>
                <div className="font-medium text-gray-800">Fasilitas</div>
                <div className="text-sm text-gray-600">
                  {museumInfo?.fasilitas?.join(', ') || '-'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200">
          <CardContent className="p-6 text-center">
            <h4 className="font-semibold text-gray-800 mb-2">Hubungi Kami</h4>
            <p className="text-sm text-gray-600 mb-4">
              Untuk informasi lebih lanjut tentang kunjungan, program edukasi, atau kerja sama
            </p>
            <div className="space-y-2 text-sm text-gray-700">
              <div>📞 Telp: {museumInfo?.kontak?.telepon || '-'}</div>
              <div>✉️ Email: {museumInfo?.kontak?.email || '-'}</div>
              <div>🌐 Website: {museumInfo?.kontak?.website || '-'}</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderProfile = () => (
    <div className="space-y-6 pb-20">
      {/* Profile Header with Visitor Info */}
      <div className="bg-gradient-to-br from-yellow-500 via-yellow-600 to-amber-600 text-black p-6 rounded-xl mx-4 mt-4">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-16 h-16 bg-black/10 rounded-full flex items-center justify-center">
            <User className="h-8 w-8 text-black" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold">{currentVisitor?.name || 'Pengunjung Museum'}</h2>
            <p className="text-yellow-900">{learningProgress.currentLevel}</p>
            <div className="flex flex-col gap-1 mt-2">
              {currentVisitor?.domicile && (
                <p className="text-sm text-yellow-800 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {currentVisitor.domicile}
                </p>
              )}
              {currentVisitor?.numberOfPeople && (
                <p className="text-sm text-yellow-800 flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Grup {currentVisitor.numberOfPeople} orang
                </p>
              )}
              {currentVisitor?.visitDate && (
                <p className="text-xs text-yellow-800 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  Bergabung: {new Date(currentVisitor.visitDate).toLocaleDateString('id-ID')}
                </p>
              )}
            </div>
          </div>
        </div>
        {learningProgress.completedLessons > 0 && (
          <div className="grid grid-cols-3 gap-4 bg-black/10 rounded-lg p-3">
            <div className="text-center">
              <div className="font-bold text-black">{learningProgress.xp}</div>
              <div className="text-xs text-yellow-900">Total XP</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-black">{learningProgress.completedLessons}</div>
              <div className="text-xs text-yellow-900">Selesai</div>
            </div>
            <div className="text-center">
              <div className="font-bold text-black">{learningProgress.badges.length}</div>
              <div className="text-xs text-yellow-900">Badge</div>
            </div>
          </div>
        )}
      </div>

      {/* Achievement Summary - Only show if there's progress */}
      {learningProgress.completedLessons > 0 && (
        <div className="px-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Ringkasan Pencapaian</h3>
          <div className="space-y-3">
            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <div className="font-medium">Pembelajaran Selesai</div>
                    <div className="text-sm text-gray-500">{learningProgress.completedLessons} dari {learningProgress.totalLessons} modul</div>
                  </div>
                </div>
                <div className="text-2xl font-bold text-green-600">
                  {Math.round((learningProgress.completedLessons / learningProgress.totalLessons) * 100)}%
                </div>
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                    <Award className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <div className="font-medium">Badge Diraih</div>
                  <div className="text-sm text-gray-500">Prestasi pembelajaran</div>
                </div>
              </div>
              <div className="text-2xl font-bold text-yellow-600">
                {learningProgress.badges.length}
              </div>  
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <Eye className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium">Koleksi Dijelajahi</div>
                  <div className="text-sm text-gray-500">Museum artifacts viewed</div>
                </div>
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {collections.length}
              </div>
            </div>
          </Card>
        </div>
      </div>
      )}

      {/* Settings */}
      <div className="px-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Pengaturan</h3>
        <div className="space-y-2">
          <Button 
            variant="ghost" 
            className="w-full justify-start h-12"
            onClick={() => setShowNotifications(true)}
          >
            <Bell className="h-5 w-5 mr-3" />
            Notifikasi
            {unreadNotificationsCount > 0 && (
              <Badge className="ml-2 bg-red-500 text-white">{unreadNotificationsCount}</Badge>
            )}
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
          <Button variant="ghost" className="w-full justify-start h-12">
            <User className="h-5 w-5 mr-3" />
            Edit Profil
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start h-12"
            onClick={() => setShowAboutMuseum(true)}
          >
            <BookOpen className="h-5 w-5 mr-3" />
            Tentang Museum
            <ChevronRight className="h-4 w-4 ml-auto" />
          </Button>
        </div>
      </div>

      {/* Admin Panel Access - Only visible when already logged in as admin */}
      {isAdmin && (
        <div className="px-4">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Administrator</h3>
          
          <Card className="mb-4 border-yellow-300 bg-gradient-to-br from-yellow-50 to-amber-50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-yellow-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-yellow-900 mb-1">Mode Administrator Aktif</h4>
                  <p className="text-sm text-yellow-700">
                    Anda memiliki akses penuh untuk mengelola konten museum, koleksi, dan materi pembelajaran.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <Button 
              className="w-full justify-start h-12 bg-yellow-600 hover:bg-yellow-700 text-black font-semibold shadow-md"
              onClick={() => setActiveTab('admin')}
            >
              <Shield className="h-5 w-5 mr-3" />
              Buka Panel Admin
              <ChevronRight className="h-4 w-4 ml-auto" />
            </Button>
            <Button 
              variant="outline" 
              className="w-full justify-start h-12 border-red-300 text-red-600 hover:bg-red-50"
              onClick={handleAdminLogout}
            >
              <LogOut className="h-5 w-5 mr-3" />
              Logout dari Admin Mode
            </Button>
          </div>
        </div>
      )}

      {/* Visitor Logout */}
      <div className="px-4 pb-4">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Akun Pengunjung</h3>
        <Button 
          variant="outline" 
          className="w-full justify-start h-12 border-gray-300 text-gray-700 hover:bg-gray-50"
          onClick={handleVisitorLogout}
        >
          <LogOut className="h-5 w-5 mr-3" />
          Keluar dari Aplikasi
          <ChevronRight className="h-4 w-4 ml-auto" />
        </Button>
        <p className="text-xs text-gray-500 mt-2 px-1">
          Data kunjungan dan progress pembelajaran Anda akan tetap tersimpan
        </p>
      </div>
    </div>
  );

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          {/* Logo Resmi Museum Lambung Mangkurat */}
          <div className="mx-auto w-24 h-24">
            <img 
              src={logoMuseum} 
              alt="Logo Museum Lambung Mangkurat" 
              className="w-full h-full object-contain drop-shadow-2xl"
            />
          </div>
          <div className="w-8 h-8 border-4 border-yellow-500/20 border-t-yellow-500 rounded-full animate-spin mx-auto"></div>
          <div className="space-y-1">
            <p className="text-gray-800 font-medium">Museum Lambung Mangkurat</p>
            <p className="text-gray-600 text-sm">Memuat aplikasi...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show welcome form if not registered
  if (!isRegistered) {
    return <WelcomeForm onComplete={handleRegistrationComplete} onAdminAccess={handleDirectAdminAccess} />;
  }

  // Show interactive learning if module is active
  if (activeLearningModule) {
    return (
      <InteractiveLearning 
        module={activeLearningModule}
        onBack={() => setActiveLearningModule(null)}
        onComplete={handleCompleteLearning}
      />
    );
  }

  // Show About Museum page
  if (showAboutMuseum) {
    return renderAboutMuseum();
  }

  // Show admin panel if admin is logged in and admin tab is active
  if (isAdmin && activeTab === 'admin') {
    return (
      <div className="min-h-screen bg-gray-50">
        <AdminPanel 
          onBack={() => setActiveTab('profile')} 
          onLogout={handleAdminLogout}
        />
      </div>
    );
  }

  // Main app
  return (
    <div className="min-h-screen bg-gray-50">

      {/* Header */}
      <header className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-black sticky top-0 z-50 border-b border-yellow-300">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            {/* Logo Resmi Museum Lambung Mangkurat */}
            <div className="w-12 h-12">
              <img 
                src={logoMuseum} 
                alt="Logo Museum Lambung Mangkurat" 
                className="w-full h-full object-contain drop-shadow-md"
              />
            </div>
            <div>
              <h1 className="font-bold text-black">Museum Lambung Mangkurat</h1>
              <div className="text-xs text-yellow-800">Banjarbaru - Kalimantan Selatan</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Badge className="bg-yellow-700 text-white">
                <Shield className="h-3 w-3 mr-1" />
                Admin
              </Badge>
            )}
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-black hover:bg-black/10 relative"
              onClick={() => setShowNotifications(true)}
            >
              <Bell className="h-5 w-5" />
              {unreadNotificationsCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs">
                  {unreadNotificationsCount}
                </Badge>
              )}
            </Button>
            <Button variant="ghost" size="sm" className="text-black hover:bg-black/10">
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-screen">
        {selectedCollection ? (
          <CollectionDetail 
            collection={selectedCollection} 
            onBack={() => setSelectedCollection(null)} 
          />
        ) : (
          <>
            {activeTab === 'home' && renderHome()}
            {activeTab === 'collections' && renderCollections()}
            {activeTab === 'learning' && renderLearning()}
            {activeTab === 'profile' && renderProfile()}
          </>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="grid grid-cols-4 h-16">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center justify-center gap-1 ${
              activeTab === 'home' 
                ? 'text-yellow-600 bg-yellow-50' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Beranda</span>
          </button>
          <button
            onClick={() => setActiveTab('collections')}
            className={`flex flex-col items-center justify-center gap-1 ${
              activeTab === 'collections' 
                ? 'text-yellow-600 bg-yellow-50' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-xs">Koleksi</span>
          </button>
          <button
            onClick={() => setActiveTab('learning')}
            className={`flex flex-col items-center justify-center gap-1 ${
              activeTab === 'learning' 
                ? 'text-yellow-600 bg-yellow-50' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Trophy className="h-5 w-5" />
            <span className="text-xs">Belajar</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center justify-center gap-1 ${
              activeTab === 'profile' 
                ? 'text-yellow-600 bg-yellow-50' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <User className="h-5 w-5" />
            <span className="text-xs">Profil</span>
          </button>
        </div>
      </nav>

      {/* Notifications Dialog */}
      <Dialog open={showNotifications} onOpenChange={setShowNotifications}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Notifikasi</span>
              {notifications.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={markAllNotificationsAsRead}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  Tandai Semua Dibaca
                </Button>
              )}
            </DialogTitle>
            <DialogDescription>
              {unreadNotificationsCount > 0 
                ? `Anda memiliki ${unreadNotificationsCount} notifikasi yang belum dibaca`
                : 'Semua notifikasi telah dibaca'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex-1 overflow-y-auto pr-2">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Bell className="h-16 w-16 text-gray-300 mb-4" />
                <p className="text-gray-500">Belum ada notifikasi</p>
                <p className="text-sm text-gray-400 mt-2">
                  Notifikasi akan muncul ketika ada konten baru
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <Card 
                    key={notification.id}
                    className={`cursor-pointer transition-all ${
                      !notification.is_read 
                        ? 'bg-yellow-50 border-yellow-200' 
                        : 'bg-white hover:bg-gray-50'
                    }`}
                    onClick={() => markNotificationAsRead(notification.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-sm">
                              {notification.title}
                            </h4>
                            {!notification.is_read && (
                              <Badge className="bg-blue-500 text-white text-xs px-1.5 py-0">
                                Baru
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {notification.message}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(notification.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          }}
                          className="text-gray-400 hover:text-red-600 h-8 w-8 p-0"
                        >
                          ×
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="mt-4">
            <Button 
              onClick={() => setShowNotifications(false)}
              className="w-full bg-yellow-600 hover:bg-yellow-700"
            >
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Floating AI Assistant Button */}
      {!(isAdmin && activeTab === 'admin') && isRegistered && (
        <div className="fixed bottom-6 right-6 z-40">
          <Button
            onClick={() => setShowAIAssistant(!showAIAssistant)}
            className="w-16 h-16 rounded-full shadow-2xl bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white flex items-center justify-center animate-bounce hover:animate-none transition-all"
            style={{ animationDuration: '2s' }}
          >
            {showAIAssistant ? (
              <MessageCircle className="w-8 h-8" />
            ) : (
              <Bot className="w-8 h-8" />
            )}
          </Button>
          {!showAIAssistant && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold animate-pulse">
              AI
            </div>
          )}
        </div>
      )}

      {/* Lean Intelligent Service Assistant Component */}
      <LeanIntelligentAssistant />

      {/* Toast notifications */}
      <Toaster position="top-center" richColors />
      
      {/* AI Setup Modal */}
      <AISetup />
    </div>
  );
}

// Wrapper to provide data context
function AppWrapper() {
  return (
    <ErrorBoundary>
      <MuseumDataProvider>
        <App />
      </MuseumDataProvider>
    </ErrorBoundary>
  );
}

export default AppWrapper;