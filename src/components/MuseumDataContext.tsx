import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  categoriesApi, 
  collectionsApi, 
  materialsApi, 
  notificationsApi, 
  commentsApi, 
  museumInfoApi,
  visitorsApi,
  knowledgeBaseApi
} from '../utils/supabase/api';
import { safeLocalStorage } from '../utils/localStorage';

interface Category {
  id: number;
  nama_kategori: string;
  deskripsi_kategori: string;
  gambar_kategori: string;
  klasifikasi_standar?: string;
  ruang_museum?: string;
  created_at: string;
  status: string;
}

interface Collection {
  id: number;
  kategori_id: number;
  nama_koleksi: string;
  deskripsi: string;
  tahun_koleksi: number;
  gambar_utama: string;
  lokasi_display: string;
  nomor_inventaris: string;
  nomor_registrasi: string;
  asal_usul: string;
  ruang_penyimpanan: string;
  klasifikasi: string;
  nilai_sejarah: string;
  kondisi: string;
  cara_perolehan: string;
  bahan: string;
  status: string;
  views?: number;
  likes?: number;
}

interface Material {
  id: number;
  collection_id: number;
  judul: string;
  konten: string;
  tipe_media: string;
  durasi_estimasi: number;
  tingkat_kesulitan: string;
  status: string;
}

interface MuseumInfo {
  nama_museum: string;
  tagline: string;
  deskripsi_singkat: string;
  deskripsi_lengkap: string;
  sejarah: string;
  visi: string;
  misi: string[];
  jam_operasional: {
    senin_jumat: string;
    sabtu_minggu: string;
  };
  lokasi: {
    alamat: string;
    kota: string;
    provinsi: string;
  };
  kontak: {
    telepon: string;
    email: string;
    website: string;
  };
  fasilitas: string[];
  gambar_hero: string;
}

interface Visitor {
  id: number;
  name: string;
  domicile: string;
  numberOfPeople: number;
  visitDate: string;
  visitTime: string;
  timestamp: string;
}

export interface Comment {
  id: number;
  collection_id: number;
  visitor_name: string;
  comment_text: string;
  rating?: number;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  type: 'new_collection' | 'new_category' | 'new_material' | 'info';
  created_at: string;
  is_read: boolean;
  link?: string;
}

export interface KnowledgeBase {
  id: number;
  pertanyaan: string;
  jawaban: string;
  kategori_kb?: string;
  tags?: string[];
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  usage_count?: number;
}

interface MuseumDataContextType {
  categories: Category[];
  collections: Collection[];
  materials: Material[];
  museumInfo: MuseumInfo;
  visitors: Visitor[];
  totalVisitorCount: number;
  comments: Comment[];
  notifications: Notification[];
  unreadNotificationsCount: number;
  knowledgeBase: KnowledgeBase[];
  addCategory: (category: Omit<Category, 'id' | 'created_at' | 'status'>) => void;
  updateCategory: (id: number, category: Partial<Category>) => void;
  deleteCategory: (id: number) => void;
  addCollection: (collection: Omit<Collection, 'id' | 'status'>) => void;
  updateCollection: (id: number, collection: Partial<Collection>) => void;
  deleteCollection: (id: number) => void;
  incrementCollectionViews: (id: number) => void;
  toggleCollectionLike: (id: number) => boolean;
  addMaterial: (material: Omit<Material, 'id' | 'status'>) => void;
  updateMaterial: (id: number, material: Partial<Material>) => void;
  deleteMaterial: (id: number) => void;
  updateMuseumInfo: (info: MuseumInfo | Partial<MuseumInfo>) => void;
  addVisitor: (visitor: Omit<Visitor, 'id' | 'timestamp'>) => Promise<void>;
  addComment: (comment: Omit<Comment, 'id' | 'created_at' | 'status'>) => void;
  approveComment: (id: number) => void;
  rejectComment: (id: number) => void;
  deleteComment: (id: number) => void;
  getCollectionComments: (collection_id: number) => Comment[];
  addNotification: (notification: Omit<Notification, 'id' | 'created_at' | 'is_read'>) => void;
  markNotificationAsRead: (id: number) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: number) => void;
  addKnowledgeBase: (kb: Omit<KnowledgeBase, 'id' | 'created_at' | 'usage_count'>) => void;
  updateKnowledgeBase: (id: number, kb: Partial<KnowledgeBase>) => void;
  deleteKnowledgeBase: (id: number) => void;
}

const MuseumDataContext = createContext<MuseumDataContextType | undefined>(undefined);

const defaultCategories: Category[] = [];

const defaultCollections: Collection[] = [];

const defaultMuseumInfo: MuseumInfo = {
  nama_museum: "Museum Lambung Mangkurat",
  tagline: "Melestarikan Warisan Budaya Kalimantan Selatan",
  deskripsi_singkat: "Museum provinsi yang menyimpan dan memamerkan berbagai koleksi warisan budaya masyarakat Banjar dan Kalimantan Selatan.",
  deskripsi_lengkap: "Museum Lambung Mangkurat merupakan museum provinsi Kalimantan Selatan yang menyimpan dan memamerkan berbagai koleksi warisan budaya masyarakat Banjar dan Kalimantan Selatan. Museum ini menjadi pusat pelestarian dan edukasi budaya bagi generasi masa kini dan mendatang.",
  sejarah: "Nama 'Lambung Mangkurat' diambil dari salah satu raja terkenal Kerajaan Banjar yang berjasa dalam perkembangan peradaban di wilayah Kalimantan Selatan.",
  visi: "Menjadi pusat pelestarian, penelitian, dan edukasi budaya Kalimantan Selatan yang unggul dan terpercaya dalam melestarikan warisan budaya untuk generasi masa depan.",
  misi: [
    "Mengumpulkan, merawat, dan melestarikan benda-benda bersejarah dan budaya Kalimantan Selatan",
    "Menyelenggarakan pameran edukatif yang menarik dan informatif",
    "Menjadi pusat pembelajaran budaya bagi masyarakat dan pelajar",
    "Mendorong penelitian dan dokumentasi budaya lokal"
  ],
  jam_operasional: {
    senin_jumat: "08.00 - 16.00 WITA",
    sabtu_minggu: "Tutup"
  },
  lokasi: {
    alamat: "Jl. Ahmad Yani Km. 35.5",
    kota: "Banjarbaru",
    provinsi: "Kalimantan Selatan"
  },
  kontak: {
    telepon: "(0511) 4774517",
    email: "museumkalsel@example.com",
    website: "www.museumkalsel.go.id"
  },
  fasilitas: [
    "Ruang pameran",
    "Area parkir",
    "Toilet",
    "Mushola",
    "Taman",
    "Area foto"
  ],
  gambar_hero: "https://images.unsplash.com/photo-1565452447961-57f0e4d96512?w=800&h=400&fit=crop"
};

const defaultMaterials: Material[] = [];

const defaultKnowledgeBase: KnowledgeBase[] = [
  {
    id: 1,
    pertanyaan: "Jam operasional museum apa?",
    jawaban: "Museum Lambung Mangkurat buka setiap Senin-Jumat pukul 08.00-16.00 WITA. Museum tutup pada hari Sabtu dan Minggu. Kami juga tutup pada hari libur nasional. 📍 Lokasi: Jl. Ahmad Yani Km. 35.5, Banjarbaru, Kalimantan Selatan.",
    kategori_kb: "Informasi Umum",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 2,
    pertanyaan: "Berapa harga tiket masuk museum?",
    jawaban: "Museum Lambung Mangkurat menerapkan kebijakan tiket masuk GRATIS untuk semua pengunjung. Kami percaya bahwa pendidikan dan pelestarian budaya harus dapat diakses oleh semua orang. 🎫✨",
    kategori_kb: "Informasi Umum",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 3,
    pertanyaan: "Apa saja koleksi yang ada di museum?",
    jawaban: "Museum kami memiliki berbagai koleksi warisan budaya Kalimantan Selatan yang terbagi dalam 5 ruang: Ruang Induk Atas, Ruang Induk Bawah, Ruang Temporer, Ruang Kain, dan Ruang Keramik. Setiap ruang menampilkan artifact unik seperti keramik kuno, kain tradisional, senjata tradisional, dan benda-benda bersejarah lainnya. 🎨",
    kategori_kb: "Koleksi",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 4,
    pertanyaan: "Bagaimana cara ke museum?",
    jawaban: "Museum Lambung Mangkurat terletak di Jl. Ahmad Yani Km. 35.5, Banjarbaru, Kalimantan Selatan. Dari Banjarmasin, Anda bisa menggunakan kendaraan pribadi atau angkutan umum menuju Banjarbaru. Museum berada di jalur utama yang mudah diakses. 🚗",
    kategori_kb: "Informasi Umum",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 5,
    pertanyaan: "Apa fasilitas yang tersedia di museum?",
    jawaban: "Museum Lambung Mangkurat menyediakan berbagai fasilitas untuk kenyamanan pengunjung: Ruang pameran yang luas, Area parkir, Toilet bersih, Mushola, Taman yang asri, dan Area foto yang instagramable. Semua fasilitas dapat digunakan secara gratis. 📸",
    kategori_kb: "Fasilitas",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 6,
    pertanyaan: "Apakah museum cocok untuk anak-anak?",
    jawaban: "Sangat cocok! Museum Lambung Mangkurat menyediakan materi edukasi yang ramah anak dan interaktif. Kami juga menyambut kunjungan sekolah dengan senang hati. Anak-anak dapat belajar tentang sejarah dan budaya Kalimantan Selatan dengan cara yang menyenangkan. 👨‍👩‍👧‍👦",
    kategori_kb: "Edukasi",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 7,
    pertanyaan: "Boleh foto di dalam museum?",
    jawaban: "Ya, pengunjung diperbolehkan berfoto di area museum. Namun, kami mohon untuk tidak menggunakan flash pada kamera karena dapat merusak koleksi. Mohon juga untuk tidak menyentuh koleksi museum. Selamat berfoto dan bagikan pengalaman Anda! 📷",
    kategori_kb: "Aturan",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 8,
    pertanyaan: "Apa yang dimaksud dengan Lambung Mangkurat?",
    jawaban: "Lambung Mangkurat adalah nama salah satu raja terkenal Kerajaan Banjar yang berjasa dalam perkembangan peradaban di wilayah Kalimantan Selatan. Nama beliau diabadikan sebagai nama museum ini untuk menghormati kontribusinya terhadap sejarah dan budaya Banjar. 👑",
    kategori_kb: "Sejarah",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 9,
    pertanyaan: "Apakah ada pemandu wisata?",
    jawaban: "Ya, kami menyediakan layanan pemandu wisata untuk group atau rombongan yang ingin mendapatkan penjelasan lebih detail tentang koleksi museum. Untuk informasi lebih lanjut, silakan hubungi kami di (0511) 4774517 atau email museumkalsel@example.com. 👨‍🏫",
    kategori_kb: "Layanan",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  },
  {
    id: 10,
    pertanyaan: "Apakah museum bisa disewa untuk acara?",
    jawaban: "Museum Lambung Mangkurat dapat menyediakan ruang untuk acara edukatif, seminar, atau pameran temporer yang berkaitan dengan budaya dan sejarah. Untuk informasi lebih lanjut tentang penyewaan ruang, silakan hubungi kami melalui telepon (0511) 4774517. 🏛️",
    kategori_kb: "Layanan",
    is_active: true,
    created_at: new Date().toISOString(),
    usage_count: 0
  }
];

export function MuseumDataProvider({ children }: { children: ReactNode }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [museumInfo, setMuseumInfo] = useState<MuseumInfo>(defaultMuseumInfo);
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [totalVisitorCount, setTotalVisitorCount] = useState<number>(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState<number>(0);
  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBase[]>([]);
  const [isLoadingFromSupabase, setIsLoadingFromSupabase] = useState(false);

  // Load data from Supabase (with localStorage fallback)
  const loadDataFromSupabase = async () => {
    try {
      setIsLoadingFromSupabase(true);
      // Removed console.log to reduce noise

      const [
        categoriesRes,
        collectionsRes,
        materialsRes,
        notificationsRes,
        commentsRes,
        museumInfoRes,
        visitorsRes,
        knowledgeBaseRes
      ] = await Promise.all([
        categoriesApi.getAll().catch(() => ({ success: false, data: [] })),
        collectionsApi.getAll().catch(() => ({ success: false, data: [] })),
        materialsApi.getAll().catch(() => ({ success: false, data: [] })),
        notificationsApi.getAll().catch(() => ({ success: false, data: [] })),
        commentsApi.getAll().catch(() => ({ success: false, data: [] })),
        museumInfoApi.get().catch(() => ({ success: false, data: defaultMuseumInfo })),
        visitorsApi.getAll().catch(() => ({ success: false, data: [] })),
        knowledgeBaseApi.getAll().catch(() => ({ success: false, data: [] }))
      ]);

      let hasAnySuccess = false;

      if (categoriesRes.success && categoriesRes.data.length > 0) {
        setCategories(categoriesRes.data);
        safeLocalStorage.setItem('museumCategories', JSON.stringify(categoriesRes.data));
        hasAnySuccess = true;
      }

      if (collectionsRes.success && collectionsRes.data.length > 0) {
        // Ensure all collections have views and likes fields
        const collectionsWithDefaults = collectionsRes.data.map((col: Collection) => ({
          ...col,
          views: col.views ?? 0,
          likes: col.likes ?? 0
        }));
        setCollections(collectionsWithDefaults);
        safeLocalStorage.setItem('museumCollections', JSON.stringify(collectionsWithDefaults));
        hasAnySuccess = true;
      }

      if (materialsRes.success && materialsRes.data.length > 0) {
        setMaterials(materialsRes.data);
        safeLocalStorage.setItem('museumMaterials', JSON.stringify(materialsRes.data));
        hasAnySuccess = true;
      }

      if (notificationsRes.success) {
        setNotifications(notificationsRes.data);
        safeLocalStorage.setItem('museumNotifications', JSON.stringify(notificationsRes.data));
        hasAnySuccess = true;
      }

      if (commentsRes.success) {
        setComments(commentsRes.data);
        safeLocalStorage.setItem('museumComments', JSON.stringify(commentsRes.data));
        hasAnySuccess = true;
      }

      if (museumInfoRes.success) {
        setMuseumInfo(museumInfoRes.data);
        safeLocalStorage.setItem('museumInfo', JSON.stringify(museumInfoRes.data));
        hasAnySuccess = true;
      }

      if (visitorsRes.success) {
        setVisitors(visitorsRes.data);
        safeLocalStorage.setItem('museumVisitors', JSON.stringify(visitorsRes.data));
        // Calculate total visitor count
        const total = visitorsRes.data.reduce((sum: number, visitor: any) => sum + (visitor.numberOfPeople || 0), 0);
        setTotalVisitorCount(total);
        hasAnySuccess = true;
      }

      if (knowledgeBaseRes.success && knowledgeBaseRes.data.length > 0) {
        setKnowledgeBase(knowledgeBaseRes.data);
        safeLocalStorage.setItem('museumKnowledgeBase', JSON.stringify(knowledgeBaseRes.data));
        hasAnySuccess = true;
      } else {
        // Always set default knowledge base if API fails or returns empty
        setKnowledgeBase(defaultKnowledgeBase);
        safeLocalStorage.setItem('museumKnowledgeBase', JSON.stringify(defaultKnowledgeBase));
      }

      if (hasAnySuccess) {
        console.log('✅ Data loaded from Supabase successfully');
      } else {
        console.log('ℹ️ Using local/default data (API not available)');
      }
    } catch (error) {
      // Silent error - just use localStorage/defaults
      console.log('ℹ️ Using local/default data');
    } finally {
      setIsLoadingFromSupabase(false);
    }
  };

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      // Clear old data if exists (untuk reset ke data kosong)
      const shouldClearOldData = !safeLocalStorage.getItem('dataCleared_v3');
      if (shouldClearOldData) {
        safeLocalStorage.removeItem('museumCategories');
        safeLocalStorage.removeItem('museumCollections');
        safeLocalStorage.removeItem('museumMaterials');
        safeLocalStorage.removeItem('learningProgress');
        // Remove old version flags
        safeLocalStorage.removeItem('dataCleared_v2');
        safeLocalStorage.setItem('dataCleared_v3', 'true');
      }

      const savedCategories = safeLocalStorage.getItem('museumCategories');
      const savedCollections = safeLocalStorage.getItem('museumCollections');
      const savedMaterials = safeLocalStorage.getItem('museumMaterials');
      const savedMuseumInfo = safeLocalStorage.getItem('museumInfo');
      const savedVisitors = safeLocalStorage.getItem('museumVisitors');
      const savedComments = safeLocalStorage.getItem('museumComments');

    if (savedCategories) {
      try {
        setCategories(JSON.parse(savedCategories));
      } catch (error) {
        console.error('Error loading categories:', error);
        setCategories([]);
      }
    }

    if (savedCollections) {
      try {
        setCollections(JSON.parse(savedCollections));
      } catch (error) {
        console.error('Error loading collections:', error);
        setCollections([]);
      }
    }

    if (savedMaterials) {
      try {
        setMaterials(JSON.parse(savedMaterials));
      } catch (error) {
        console.error('Error loading materials:', error);
        setMaterials([]);
      }
    }

    if (savedMuseumInfo) {
      try {
        const parsedInfo = JSON.parse(savedMuseumInfo);
        
        // Migrate old jam_operasional structure to new structure
        if (parsedInfo.jam_operasional && 'senin' in parsedInfo.jam_operasional) {
          // Old structure detected, migrate to new structure
          parsedInfo.jam_operasional = {
            senin_jumat: parsedInfo.jam_operasional.selasa_minggu || "08.00 - 16.00 WITA",
            sabtu_minggu: parsedInfo.jam_operasional.senin || "Tutup"
          };
          // Save migrated data
          safeLocalStorage.setItem('museumInfo', JSON.stringify(parsedInfo));
        }
        
        setMuseumInfo(parsedInfo);
      } catch (error) {
        console.error('Error loading museum info:', error);
        setMuseumInfo(defaultMuseumInfo);
      }
    } else {
      setMuseumInfo(defaultMuseumInfo);
    }

    // Load visitors data
    if (savedVisitors) {
      try {
        const parsedVisitors = JSON.parse(savedVisitors);
        setVisitors(parsedVisitors);
        // Calculate total visitor count (sum of numberOfPeople from all visitors)
        const total = parsedVisitors.reduce((sum: number, visitor: Visitor) => sum + visitor.numberOfPeople, 0);
        setTotalVisitorCount(total);
      } catch (error) {
        console.error('Error loading visitors:', error);
        setVisitors([]);
        setTotalVisitorCount(0);
      }
    } else {
      setVisitors([]);
      setTotalVisitorCount(0);
    }

    // Load comments data
    if (savedComments) {
      try {
        setComments(JSON.parse(savedComments));
      } catch (error) {
        console.error('Error loading comments:', error);
        setComments([]);
      }
    } else {
      setComments([]);
    }

    // Load notifications data
    const savedNotifications = safeLocalStorage.getItem('museumNotifications');
    if (savedNotifications) {
      try {
        const parsedNotifications = JSON.parse(savedNotifications);
        setNotifications(parsedNotifications);
        const unreadCount = parsedNotifications.filter((n: Notification) => !n.is_read).length;
        setUnreadNotificationsCount(unreadCount);
      } catch (error) {
        console.error('Error loading notifications:', error);
        setNotifications([]);
        setUnreadNotificationsCount(0);
      }
    } else {
      setNotifications([]);
      setUnreadNotificationsCount(0);
    }

    // Load knowledge base data
    const savedKnowledgeBase = safeLocalStorage.getItem('museumKnowledgeBase');
    if (savedKnowledgeBase) {
      try {
        const parsedKnowledgeBase = JSON.parse(savedKnowledgeBase);
        // If empty, use defaults
        if (parsedKnowledgeBase.length === 0) {
          setKnowledgeBase(defaultKnowledgeBase);
          safeLocalStorage.setItem('museumKnowledgeBase', JSON.stringify(defaultKnowledgeBase));
        } else {
          setKnowledgeBase(parsedKnowledgeBase);
        }
      } catch (error) {
        console.error('Error loading knowledge base:', error);
        setKnowledgeBase(defaultKnowledgeBase);
        safeLocalStorage.setItem('museumKnowledgeBase', JSON.stringify(defaultKnowledgeBase));
      }
    } else {
      // First time - use defaults
      setKnowledgeBase(defaultKnowledgeBase);
      safeLocalStorage.setItem('museumKnowledgeBase', JSON.stringify(defaultKnowledgeBase));
    }

      // Load fresh data from Supabase after localStorage
      loadDataFromSupabase();
    } catch (error) {
      console.error('Critical error in data initialization:', error);
      // Set default values to prevent app crash
      setCategories([]);
      setCollections([]);
      setMaterials([]);
      setMuseumInfo(defaultMuseumInfo);
      setVisitors([]);
      setComments([]);
      setNotifications([]);
      setKnowledgeBase(defaultKnowledgeBase); // Use defaults instead of empty array
    }
  }, []);

  // Save categories to localStorage whenever they change
  useEffect(() => {
    if (categories.length > 0) {
      safeLocalStorage.setItem('museumCategories', JSON.stringify(categories));
    }
  }, [categories]);

  // Save collections to localStorage whenever they change
  useEffect(() => {
    if (collections.length > 0) {
      console.log('Saving collections to localStorage:', collections);
      safeLocalStorage.setItem('museumCollections', JSON.stringify(collections));
      console.log('Collections saved successfully');
    }
  }, [collections]);

  // Save materials to localStorage whenever they change
  useEffect(() => {
    if (materials.length > 0) {
      safeLocalStorage.setItem('museumMaterials', JSON.stringify(materials));
    }
  }, [materials]);

  // Save museum info to localStorage whenever it changes
  useEffect(() => {
    safeLocalStorage.setItem('museumInfo', JSON.stringify(museumInfo));
  }, [museumInfo]);

  // Save comments to localStorage whenever they change
  useEffect(() => {
    if (comments.length > 0) {
      safeLocalStorage.setItem('museumComments', JSON.stringify(comments));
    }
  }, [comments]);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    safeLocalStorage.setItem('museumNotifications', JSON.stringify(notifications));
    const unreadCount = notifications.filter(n => !n.is_read).length;
    setUnreadNotificationsCount(unreadCount);
  }, [notifications]);

  // Save knowledge base to localStorage whenever it changes
  useEffect(() => {
    safeLocalStorage.setItem('museumKnowledgeBase', JSON.stringify(knowledgeBase));
  }, [knowledgeBase]);

  // Listen for changes in visitor data (when new visitors register)
  useEffect(() => {
    const handleStorageChange = () => {
      const savedVisitors = safeLocalStorage.getItem('museumVisitors');
      if (savedVisitors) {
        try {
          const parsedVisitors = JSON.parse(savedVisitors);
          setVisitors(parsedVisitors);
          const total = parsedVisitors.reduce((sum: number, visitor: Visitor) => sum + visitor.numberOfPeople, 0);
          setTotalVisitorCount(total);
        } catch (error) {
          console.error('Error loading visitors:', error);
        }
      }
    };

    const handleVisitorRegistered = () => {
      console.log('New visitor registered, reloading data from Supabase...');
      loadDataFromSupabase();
    };

    // Listen for storage events (cross-tab updates)
    window.addEventListener('storage', handleStorageChange);
    
    // Listen for custom event when new visitor is registered
    window.addEventListener('visitorRegistered', handleVisitorRegistered);
    
    // Also check periodically for updates in the same tab
    const interval = setInterval(handleStorageChange, 2000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('visitorRegistered', handleVisitorRegistered);
      clearInterval(interval);
    };
  }, []);

  const addCategory = async (categoryData: Omit<Category, 'id' | 'created_at' | 'status'>) => {
    try {
      const response = await categoriesApi.create(categoryData);
      if (response.success) {
        setCategories([...categories, response.data]);
        
        // Add notification
        addNotification({
          title: '📂 Kategori Baru Ditambahkan',
          message: `Kategori "${categoryData.nama_kategori}" telah ditambahkan ke museum`,
          type: 'new_category'
        });
      }
    } catch (error) {
      console.error('Error adding category:', error);
      // Fallback to local state
      const newCategory: Category = {
        ...categoryData,
        id: categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1,
        created_at: new Date().toISOString().split('T')[0],
        status: 'active'
      };
      setCategories([...categories, newCategory]);
    }
  };

  const updateCategory = async (id: number, categoryData: Partial<Category>) => {
    try {
      const response = await categoriesApi.update(id, categoryData);
      if (response.success) {
        setCategories(categories.map(cat => 
          cat.id === id ? { ...cat, ...categoryData } : cat
        ));
      }
    } catch (error) {
      console.error('Error updating category:', error);
      setCategories(categories.map(cat => 
        cat.id === id ? { ...cat, ...categoryData } : cat
      ));
    }
  };

  const deleteCategory = async (id: number) => {
    try {
      await categoriesApi.delete(id);
      setCategories(categories.filter(cat => cat.id !== id));
      setCollections(collections.filter(col => col.kategori_id !== id));
    } catch (error) {
      console.error('Error deleting category:', error);
      setCategories(categories.filter(cat => cat.id !== id));
      setCollections(collections.filter(col => col.kategori_id !== id));
    }
  };

  const addCollection = async (collectionData: Omit<Collection, 'id' | 'status'>) => {
    try {
      const response = await collectionsApi.create(collectionData);
      if (response.success) {
        setCollections([...collections, response.data]);
        
        // Add notification
        addNotification({
          title: '🎨 Koleksi Baru Ditambahkan',
          message: `Koleksi "${collectionData.nama_koleksi}" telah ditambahkan ke museum`,
          type: 'new_collection'
        });
      }
    } catch (error) {
      console.error('Error adding collection:', error);
      // Fallback to local state
      const newCollection: Collection = {
        ...collectionData,
        id: collections.length > 0 ? Math.max(...collections.map(c => c.id)) + 1 : 1,
        status: 'display',
        views: 0,
        likes: 0
      };
      setCollections([...collections, newCollection]);
    }
  };

  const updateCollection = async (id: number, collectionData: Partial<Collection>) => {
    try {
      await collectionsApi.update(id, collectionData);
      setCollections(collections.map(col => 
        col.id === id ? { ...col, ...collectionData } : col
      ));
    } catch (error) {
      console.error('Error updating collection:', error);
      setCollections(collections.map(col => 
        col.id === id ? { ...col, ...collectionData } : col
      ));
    }
  };

  const deleteCollection = async (id: number) => {
    try {
      await collectionsApi.delete(id);
      setCollections(collections.filter(col => col.id !== id));
      setMaterials(materials.filter(mat => mat.collection_id !== id));
    } catch (error) {
      console.error('Error deleting collection:', error);
      setCollections(collections.filter(col => col.id !== id));
      setMaterials(materials.filter(mat => mat.collection_id !== id));
    }
  };

  const incrementCollectionViews = (id: number) => {
    const updatedCollections = collections.map(col => {
      if (col.id === id) {
        const newViews = (col.views || 0) + 1;
        // Update in backend
        collectionsApi.update(id, { views: newViews }).catch(err => 
          console.error('Error updating views:', err)
        );
        return { ...col, views: newViews };
      }
      return col;
    });
    setCollections(updatedCollections);
  };

  const toggleCollectionLike = (id: number): boolean => {
    // Check if already liked from localStorage
    const likedCollections = JSON.parse(safeLocalStorage.getItem('likedCollections') || '[]');
    const isCurrentlyLiked = likedCollections.includes(id);
    
    const updatedCollections = collections.map(col => {
      if (col.id === id) {
        const newLikes = isCurrentlyLiked ? (col.likes || 0) - 1 : (col.likes || 0) + 1;
        // Update in backend
        collectionsApi.update(id, { likes: newLikes }).catch(err => 
          console.error('Error updating likes:', err)
        );
        return { ...col, likes: newLikes };
      }
      return col;
    });
    setCollections(updatedCollections);
    
    // Update localStorage
    if (isCurrentlyLiked) {
      const filtered = likedCollections.filter((colId: number) => colId !== id);
      safeLocalStorage.setItem('likedCollections', JSON.stringify(filtered));
      return false; // Now unliked
    } else {
      likedCollections.push(id);
      safeLocalStorage.setItem('likedCollections', JSON.stringify(likedCollections));
      return true; // Now liked
    }
  };

  const addMaterial = async (materialData: Omit<Material, 'id' | 'status'>) => {
    try {
      const response = await materialsApi.create(materialData);
      if (response.success) {
        setMaterials([...materials, response.data]);
        
        // Add notification
        const collection = collections.find(c => c.id === materialData.collection_id);
        addNotification({
          title: '📚 Materi Baru Tersedia',
          message: `Materi pembelajaran "${materialData.judul}" untuk ${collection?.nama_koleksi || 'koleksi'} telah ditambahkan`,
          type: 'new_material'
        });
      }
    } catch (error) {
      console.error('Error adding material:', error);
      // Fallback to local state
      const newMaterial: Material = {
        ...materialData,
        id: materials.length > 0 ? Math.max(...materials.map(m => m.id)) + 1 : 1,
        status: 'published'
      };
      setMaterials([...materials, newMaterial]);
    }
  };

  const updateMaterial = async (id: number, materialData: Partial<Material>) => {
    try {
      await materialsApi.update(id, materialData);
      setMaterials(materials.map(mat => 
        mat.id === id ? { ...mat, ...materialData } : mat
      ));
    } catch (error) {
      console.error('Error updating material:', error);
      setMaterials(materials.map(mat => 
        mat.id === id ? { ...mat, ...materialData } : mat
      ));
    }
  };

  const deleteMaterial = async (id: number) => {
    try {
      await materialsApi.delete(id);
      setMaterials(materials.filter(mat => mat.id !== id));
    } catch (error) {
      console.error('Error deleting material:', error);
      setMaterials(materials.filter(mat => mat.id !== id));
    }
  };

  const updateMuseumInfo = async (infoData: MuseumInfo | Partial<MuseumInfo>) => {
    try {
      // Always use a callback to ensure we get the latest state
      const updatedInfo = await new Promise<MuseumInfo>((resolve) => {
        setMuseumInfo(prev => {
          // If it's a full MuseumInfo object with all required fields
          let result: MuseumInfo;
          if ('nama_museum' in infoData && 
              'jam_operasional' in infoData && 
              'lokasi' in infoData &&
              'kontak' in infoData &&
              'misi' in infoData &&
              'fasilitas' in infoData) {
            result = infoData as MuseumInfo;
          } else {
            result = { ...prev, ...infoData };
          }
          resolve(result);
          return result;
        });
      });
      
      await museumInfoApi.update(updatedInfo);
      
      // Save to localStorage as well
      safeLocalStorage.setItem('museumInfo', JSON.stringify(updatedInfo));
    } catch (error) {
      console.error('Error updating museum info:', error);
    }
  };

  const addVisitor = async (visitorData: Omit<Visitor, 'id' | 'timestamp'>) => {
    try {
      console.log('Adding visitor:', visitorData);
      const response = await visitorsApi.create(visitorData);
      if (response.success) {
        console.log('Visitor added successfully to Supabase:', response.data);
        const newVisitors = [...visitors, response.data];
        setVisitors(newVisitors);
        
        // Update total visitor count
        const newTotal = newVisitors.reduce((sum, v) => sum + v.numberOfPeople, 0);
        setTotalVisitorCount(newTotal);
        
        // Dispatch custom event to notify other components
        window.dispatchEvent(new Event('visitorRegistered'));
        
        // Reload data from Supabase to ensure synchronization
        await loadDataFromSupabase();
      }
    } catch (error) {
      console.error('Error adding visitor:', error);
      // Fallback to local state
      const newVisitor: Visitor = {
        ...visitorData,
        id: visitors.length > 0 ? Math.max(...visitors.map(v => v.id)) + 1 : 1,
        timestamp: new Date().toISOString()
      };
      const newVisitors = [...visitors, newVisitor];
      setVisitors(newVisitors);
      safeLocalStorage.setItem('museumVisitors', JSON.stringify(newVisitors));
      
      // Update total visitor count
      const newTotal = newVisitors.reduce((sum, v) => sum + v.numberOfPeople, 0);
      setTotalVisitorCount(newTotal);
    }
  };



  const addComment = async (commentData: Omit<Comment, 'id' | 'created_at' | 'status'>) => {
    try {
      const response = await commentsApi.create(commentData);
      if (response.success) {
        setComments([...comments, response.data]);
      }
    } catch (error) {
      console.error('Error adding comment:', error);
      // Fallback to local state
      const newComment: Comment = {
        ...commentData,
        id: comments.length > 0 ? Math.max(...comments.map(c => c.id)) + 1 : 1,
        created_at: new Date().toISOString(),
        status: 'pending'
      };
      setComments([...comments, newComment]);
    }
  };

  const approveComment = async (id: number) => {
    try {
      await commentsApi.update(id, { status: 'approved' });
      setComments(comments.map(comment => 
        comment.id === id ? { ...comment, status: 'approved' as const } : comment
      ));
    } catch (error) {
      console.error('Error approving comment:', error);
      setComments(comments.map(comment => 
        comment.id === id ? { ...comment, status: 'approved' as const } : comment
      ));
    }
  };

  const rejectComment = async (id: number) => {
    try {
      await commentsApi.update(id, { status: 'rejected' });
      setComments(comments.map(comment => 
        comment.id === id ? { ...comment, status: 'rejected' as const } : comment
      ));
    } catch (error) {
      console.error('Error rejecting comment:', error);
      setComments(comments.map(comment => 
        comment.id === id ? { ...comment, status: 'rejected' as const } : comment
      ));
    }
  };

  const deleteComment = async (id: number) => {
    try {
      await commentsApi.delete(id);
      setComments(comments.filter(comment => comment.id !== id));
    } catch (error) {
      console.error('Error deleting comment:', error);
      setComments(comments.filter(comment => comment.id !== id));
    }
  };

  const getCollectionComments = (collection_id: number) => {
    return comments.filter(comment => 
      comment.collection_id === collection_id && comment.status === 'approved'
    );
  };

  const addNotification = async (notificationData: Omit<Notification, 'id' | 'created_at' | 'is_read'>) => {
    try {
      const response = await notificationsApi.create(notificationData);
      if (response.success) {
        setNotifications([response.data, ...notifications]);
      }
    } catch (error) {
      console.error('Error adding notification:', error);
      // Fallback to local state
      const newNotification: Notification = {
        ...notificationData,
        id: notifications.length > 0 ? Math.max(...notifications.map(n => n.id)) + 1 : 1,
        created_at: new Date().toISOString(),
        is_read: false
      };
      setNotifications([newNotification, ...notifications]);
    }
  };

  const markNotificationAsRead = async (id: number) => {
    try {
      await notificationsApi.update(id, { is_read: true });
      setNotifications(notifications.map(notif => 
        notif.id === id ? { ...notif, is_read: true } : notif
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
      setNotifications(notifications.map(notif => 
        notif.id === id ? { ...notif, is_read: true } : notif
      ));
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications(notifications.map(notif => ({ ...notif, is_read: true })));
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      setNotifications(notifications.map(notif => ({ ...notif, is_read: true })));
    }
  };

  const deleteNotification = async (id: number) => {
    try {
      await notificationsApi.delete(id);
      setNotifications(notifications.filter(notif => notif.id !== id));
    } catch (error) {
      console.error('Error deleting notification:', error);
      setNotifications(notifications.filter(notif => notif.id !== id));
    }
  };

  const addKnowledgeBase = async (kbData: Omit<KnowledgeBase, 'id' | 'created_at' | 'usage_count'>) => {
    try {
      const response = await knowledgeBaseApi.create(kbData);
      if (response.success) {
        setKnowledgeBase([...knowledgeBase, response.data]);
      }
    } catch (error) {
      console.error('Error adding knowledge base:', error);
      // Fallback to local state
      const newKB: KnowledgeBase = {
        ...kbData,
        id: knowledgeBase.length > 0 ? Math.max(...knowledgeBase.map(kb => kb.id)) + 1 : 1,
        created_at: new Date().toISOString(),
        usage_count: 0
      };
      setKnowledgeBase([...knowledgeBase, newKB]);
    }
  };

  const updateKnowledgeBase = async (id: number, kbData: Partial<KnowledgeBase>) => {
    try {
      await knowledgeBaseApi.update(id, kbData);
      setKnowledgeBase(knowledgeBase.map(kb => 
        kb.id === id ? { ...kb, ...kbData } : kb
      ));
    } catch (error) {
      console.error('Error updating knowledge base:', error);
      setKnowledgeBase(knowledgeBase.map(kb => 
        kb.id === id ? { ...kb, ...kbData } : kb
      ));
    }
  };

  const deleteKnowledgeBase = async (id: number) => {
    try {
      await knowledgeBaseApi.delete(id);
      setKnowledgeBase(knowledgeBase.filter(kb => kb.id !== id));
    } catch (error) {
      console.error('Error deleting knowledge base:', error);
      setKnowledgeBase(knowledgeBase.filter(kb => kb.id !== id));
    }
  };

  return (
    <MuseumDataContext.Provider value={{
      categories,
      collections,
      materials,
      museumInfo,
      visitors,
      totalVisitorCount,
      comments,
      notifications,
      unreadNotificationsCount,
      knowledgeBase,
      addCategory,
      updateCategory,
      deleteCategory,
      addCollection,
      updateCollection,
      deleteCollection,
      incrementCollectionViews,
      toggleCollectionLike,
      addMaterial,
      updateMaterial,
      deleteMaterial,
      updateMuseumInfo,
      addVisitor,
      addComment,
      approveComment,
      rejectComment,
      deleteComment,
      getCollectionComments,
      addNotification,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      deleteNotification,
      addKnowledgeBase,
      updateKnowledgeBase,
      deleteKnowledgeBase
    }}>
      {children}
    </MuseumDataContext.Provider>
  );
}

export function useMuseumData() {
  const context = useContext(MuseumDataContext);
  if (context === undefined) {
    throw new Error('useMuseumData must be used within a MuseumDataProvider');
  }
  return context;
}