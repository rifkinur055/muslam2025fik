import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { useMuseumData } from './MuseumDataContext';
import { toast } from 'sonner@2.0.3';
import { 
  Send, 
  Bot, 
  User, 
  Loader2, 
  X, 
  Minimize2, 
  Maximize2, 
  Sparkles, 
  ThumbsUp, 
  ThumbsDown,
  Lightbulb,
  TrendingUp,
  Star,
  BookOpen,
  MapPin,
  Clock,
  Mic,
  Volume2,
  MessageCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  intent?: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
  feedback?: 'helpful' | 'not_helpful';
  suggestions?: string[];
  relatedCollections?: any[];
}

interface VisitorProfile {
  id: string;
  visitStartTime: Date;
  questionsAsked: number;
  topicsInterested: string[];
  collectionsViewed: string[];
  preferredLanguage: 'id' | 'en';
  engagementLevel: number; // 0-100
  lastActivity: Date;
}

interface SmartSuggestion {
  type: 'collection' | 'room' | 'learning' | 'tour';
  title: string;
  description: string;
  relevanceScore: number;
  action: () => void;
}

interface ConversationAnalytics {
  totalQuestions: number;
  avgResponseTime: number;
  satisfactionRate: number;
  popularTopics: { topic: string; count: number }[];
  sessionDuration: number;
}

interface IntelligentServiceAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
  onNavigateToCollection?: (collectionId: string) => void;
}

export function IntelligentServiceAssistant({ 
  isOpen, 
  onClose, 
  isMinimized = false, 
  onToggleMinimize,
  onNavigateToCollection 
}: IntelligentServiceAssistantProps) {
  const { collections, categories, materials, museumInfo, knowledgeBase } = useMuseumData();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [characterAnimation, setCharacterAnimation] = useState<'idle' | 'talking' | 'thinking'>('idle');
  const [visitorProfile, setVisitorProfile] = useState<VisitorProfile | null>(null);
  const [smartSuggestions, setSmartSuggestions] = useState<SmartSuggestion[]>([]);
  const [analytics, setAnalytics] = useState<ConversationAnalytics>({
    totalQuestions: 0,
    avgResponseTime: 0,
    satisfactionRate: 100,
    popularTopics: [],
    sessionDuration: 0
  });
  const [isListening, setIsListening] = useState(false);
  const [activeView, setActiveView] = useState<'chat' | 'insights' | 'recommendations'>('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const sessionStartTime = useRef<Date>(new Date());

  // Initialize visitor profile
  useEffect(() => {
    if (isOpen && !visitorProfile) {
      const profile: VisitorProfile = {
        id: `visitor_${Date.now()}`,
        visitStartTime: new Date(),
        questionsAsked: 0,
        topicsInterested: [],
        collectionsViewed: [],
        preferredLanguage: 'id',
        engagementLevel: 0,
        lastActivity: new Date()
      };
      setVisitorProfile(profile);
      
      // Load saved profile from localStorage if exists
      const savedProfile = localStorage.getItem('visitor_profile');
      if (savedProfile) {
        try {
          const parsed = JSON.parse(savedProfile);
          setVisitorProfile({ ...profile, ...parsed, visitStartTime: new Date() });
        } catch (e) {
          console.error('Error loading saved profile:', e);
        }
      }
    }
  }, [isOpen]);

  // Save visitor profile
  useEffect(() => {
    if (visitorProfile) {
      localStorage.setItem('visitor_profile', JSON.stringify(visitorProfile));
    }
  }, [visitorProfile]);

  // Update session duration
  useEffect(() => {
    if (!isOpen) return;
    
    const interval = setInterval(() => {
      const duration = Math.floor((new Date().getTime() - sessionStartTime.current.getTime()) / 1000);
      setAnalytics(prev => ({ ...prev, sessionDuration: duration }));
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  // Auto scroll to bottom
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Welcome message with personalization
  useEffect(() => {
    if (messages.length === 0 && isOpen && visitorProfile) {
      const isReturningVisitor = visitorProfile.questionsAsked > 0;
      const welcomeContent = isReturningVisitor
        ? `Selamat datang kembali! 🎉\n\nSenang bertemu Anda lagi di ${museumInfo.nama_museum}. Saya ingat Anda tertarik dengan topik: ${visitorProfile.topicsInterested.slice(0, 2).join(', ') || 'budaya lokal'}.\n\nAda yang ingin Anda tanyakan hari ini?`
        : `Halo! Selamat datang di ${museumInfo.nama_museum}! 👋\n\nSaya adalah **Asisten Cerdas Museum** yang siap memberikan pengalaman interaktif terbaik untuk Anda!\n\n✨ **Saya dapat:**\n• Memberikan rekomendasi personal\n• Menjawab pertanyaan dengan context\n• Memandu tur virtual Anda\n• Menyarankan konten menarik\n\n🎯 **Tips:** Tanyakan tentang koleksi favorit atau minta rekomendasi tour!`;

      setMessages([{
        id: '1',
        role: 'assistant',
        content: welcomeContent,
        timestamp: new Date(),
        suggestions: isReturningVisitor 
          ? ['Apa koleksi baru?', 'Lanjutkan eksplorasi saya', 'Rekomendasi untuk saya']
          : ['Mulai tur virtual', 'Koleksi populer', 'Peta museum', 'Materi edukasi']
      }]);

      // Generate initial smart suggestions
      generateSmartSuggestions();
    }
  }, [isOpen, visitorProfile, museumInfo.nama_museum]);

  // Intent recognition
  const recognizeIntent = (userMessage: string): string => {
    const lowerMsg = userMessage.toLowerCase();
    
    if (lowerMsg.includes('rekomendasi') || lowerMsg.includes('sarankan') || lowerMsg.includes('suggest')) {
      return 'recommendation';
    }
    if (lowerMsg.includes('dimana') || lowerMsg.includes('lokasi') || lowerMsg.includes('where')) {
      return 'location';
    }
    if (lowerMsg.includes('jam') || lowerMsg.includes('buka') || lowerMsg.includes('tutup') || lowerMsg.includes('kapan')) {
      return 'schedule';
    }
    if (lowerMsg.includes('sejarah') || lowerMsg.includes('cerita') || lowerMsg.includes('history')) {
      return 'history';
    }
    if (lowerMsg.includes('koleksi') || lowerMsg.includes('pameran') || lowerMsg.includes('collection')) {
      return 'collection';
    }
    if (lowerMsg.includes('edukasi') || lowerMsg.includes('belajar') || lowerMsg.includes('materi')) {
      return 'education';
    }
    if (lowerMsg.includes('tur') || lowerMsg.includes('tour') || lowerMsg.includes('panduan') || lowerMsg.includes('guide')) {
      return 'tour';
    }
    
    return 'general';
  };

  // Sentiment analysis (simple)
  const analyzeSentiment = (text: string): 'positive' | 'neutral' | 'negative' => {
    const positiveWords = ['bagus', 'menarik', 'suka', 'senang', 'keren', 'hebat', 'terima kasih', 'thanks'];
    const negativeWords = ['tidak', 'bosan', 'buruk', 'jelek', 'kecewa', 'sulit'];
    
    const lowerText = text.toLowerCase();
    const hasPositive = positiveWords.some(word => lowerText.includes(word));
    const hasNegative = negativeWords.some(word => lowerText.includes(word));
    
    if (hasPositive && !hasNegative) return 'positive';
    if (hasNegative && !hasPositive) return 'negative';
    return 'neutral';
  };

  // Generate smart suggestions based on context
  const generateSmartSuggestions = () => {
    const suggestions: SmartSuggestion[] = [];
    
    // Collection recommendations based on profile
    if (visitorProfile && visitorProfile.topicsInterested.length > 0) {
      const relatedCollections = collections.filter(col => {
        const category = categories.find(c => c.id === col.kategori_id);
        return category && visitorProfile.topicsInterested.includes(category.nama_kategori.toLowerCase());
      }).slice(0, 3);
      
      relatedCollections.forEach(col => {
        suggestions.push({
          type: 'collection',
          title: col.nama_koleksi,
          description: `Rekomendasi berdasarkan minat Anda pada ${col.deskripsi?.substring(0, 50)}...`,
          relevanceScore: 95,
          action: () => {
            if (onNavigateToCollection) {
              onNavigateToCollection(col.id);
            }
            toast.success(`Membuka detail ${col.nama_koleksi}`);
          }
        });
      });
    }
    
    // Popular collections
    const popularCollections = [...collections]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 2);
    
    popularCollections.forEach(col => {
      suggestions.push({
        type: 'collection',
        title: `🔥 ${col.nama_koleksi}`,
        description: `Koleksi populer dengan ${col.views || 0} views`,
        relevanceScore: 85,
        action: () => {
          if (onNavigateToCollection) {
            onNavigateToCollection(col.id);
          }
        }
      });
    });
    
    // Learning materials
    if (materials.length > 0) {
      suggestions.push({
        type: 'learning',
        title: '📚 Materi Edukasi',
        description: `${materials.length} materi pembelajaran tersedia`,
        relevanceScore: 80,
        action: () => {
          toast.info('Navigasi ke menu Pembelajaran Interaktif');
        }
      });
    }
    
    // Room exploration
    categories.forEach(cat => {
      if (visitorProfile && !visitorProfile.collectionsViewed.includes(cat.id.toString())) {
        suggestions.push({
          type: 'room',
          title: `🏛️ ${cat.nama_kategori}`,
          description: `Jelajahi ruang ${cat.nama_kategori}`,
          relevanceScore: 75,
          action: () => {
            toast.info(`Menampilkan koleksi di ${cat.nama_kategori}`);
          }
        });
      }
    });
    
    // Sort by relevance and take top 5
    const topSuggestions = suggestions
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);
    
    setSmartSuggestions(topSuggestions);
  };

  // Build enhanced context with visitor profile
  const buildEnhancedContext = (): string => {
    let context = '';
    
    // Museum info
    context += `Museum: ${museumInfo.nama_museum}\n`;
    context += `Lokasi: ${museumInfo.alamat || 'Banjarmasin, Kalimantan Selatan'}\n`;
    context += `Jam: ${museumInfo.jam_operasional || 'Senin-Jumat 08.00-16.00 WITA'}\n`;
    context += `Tiket: GRATIS\n\n`;

    // Visitor profile context
    if (visitorProfile) {
      context += `Visitor Profile:\n`;
      context += `- Questions asked: ${visitorProfile.questionsAsked}\n`;
      if (visitorProfile.topicsInterested.length > 0) {
        context += `- Interested in: ${visitorProfile.topicsInterested.join(', ')}\n`;
      }
      if (visitorProfile.collectionsViewed.length > 0) {
        context += `- Viewed collections: ${visitorProfile.collectionsViewed.length}\n`;
      }
      context += `- Engagement level: ${visitorProfile.engagementLevel}%\n\n`;
    }

    // Knowledge base
    if (knowledgeBase && knowledgeBase.length > 0) {
      context += `FAQ:\n`;
      const activeKB = knowledgeBase.filter(kb => kb.is_active).slice(0, 8);
      activeKB.forEach(kb => {
        const cleanQ = kb.pertanyaan.replace(/[\r\n]+/g, ' ').trim();
        const cleanA = kb.jawaban.replace(/[\r\n]+/g, ' ').trim();
        context += `Q: ${cleanQ}\nA: ${cleanA}\n\n`;
      });
    }

    // Collections summary
    if (collections.length > 0) {
      context += `Collections (${collections.length} total):\n`;
      collections.slice(0, 6).forEach(col => {
        const category = categories.find(c => c.id === col.kategori_id);
        context += `- ${col.nama_koleksi} (${category?.nama_kategori || 'Lainnya'})`;
        if (col.views) context += ` - ${col.views} views`;
        context += '\n';
      });
      context += '\n';
    }

    // Popular topics from conversation
    if (analytics.popularTopics.length > 0) {
      context += `Popular topics in this session:\n`;
      analytics.popularTopics.slice(0, 3).forEach(t => {
        context += `- ${t.topic} (${t.count}x)\n`;
      });
      context += '\n';
    }

    // Limit to 3000 chars
    if (context.length > 3000) {
      context = context.substring(0, 3000);
    }

    return context;
  };

  // Extract topics from conversation
  const extractTopics = (text: string): string[] => {
    const topics: string[] = [];
    const lowerText = text.toLowerCase();
    
    categories.forEach(cat => {
      if (lowerText.includes(cat.nama_kategori.toLowerCase())) {
        topics.push(cat.nama_kategori.toLowerCase());
      }
    });
    
    collections.forEach(col => {
      if (lowerText.includes(col.nama_koleksi.toLowerCase())) {
        topics.push(col.nama_koleksi.toLowerCase());
      }
    });
    
    // Generic topics
    const genericTopics = ['sejarah', 'budaya', 'seni', 'edukasi', 'pameran'];
    genericTopics.forEach(topic => {
      if (lowerText.includes(topic)) {
        topics.push(topic);
      }
    });
    
    return [...new Set(topics)]; // Remove duplicates
  };

  // Update visitor profile based on interaction
  const updateVisitorProfile = (userMessage: string, intent: string) => {
    if (!visitorProfile) return;
    
    const topics = extractTopics(userMessage);
    
    setVisitorProfile(prev => {
      if (!prev) return null;
      
      const newTopics = [...new Set([...prev.topicsInterested, ...topics])];
      const engagementIncrease = Math.min(5, 100 - prev.engagementLevel);
      
      return {
        ...prev,
        questionsAsked: prev.questionsAsked + 1,
        topicsInterested: newTopics.slice(-10), // Keep last 10 topics
        engagementLevel: Math.min(100, prev.engagementLevel + engagementIncrease),
        lastActivity: new Date()
      };
    });

    // Update analytics
    setAnalytics(prev => {
      const existingTopic = prev.popularTopics.find(t => t.topic === intent);
      let newPopularTopics = [...prev.popularTopics];
      
      if (existingTopic) {
        newPopularTopics = newPopularTopics.map(t => 
          t.topic === intent ? { ...t, count: t.count + 1 } : t
        );
      } else {
        newPopularTopics.push({ topic: intent, count: 1 });
      }
      
      // Sort by count and keep top 10
      newPopularTopics = newPopularTopics
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);
      
      return {
        ...prev,
        totalQuestions: prev.totalQuestions + 1,
        popularTopics: newPopularTopics
      };
    });

    // Regenerate suggestions based on new profile
    generateSmartSuggestions();
  };

  // Find related collections
  const findRelatedCollections = (userMessage: string): any[] => {
    const lowerMsg = userMessage.toLowerCase();
    const related = collections.filter(col => {
      const colName = col.nama_koleksi.toLowerCase();
      const colDesc = (col.deskripsi || '').toLowerCase();
      const category = categories.find(c => c.id === col.kategori_id);
      const catName = category?.nama_kategori.toLowerCase() || '';
      
      return colName.includes(lowerMsg) || 
             colDesc.includes(lowerMsg) || 
             catName.includes(lowerMsg) ||
             lowerMsg.includes(colName) ||
             lowerMsg.includes(catName);
    });
    
    return related.slice(0, 3);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const questionStartTime = Date.now();
    const intent = recognizeIntent(inputMessage);
    const sentiment = analyzeSentiment(inputMessage);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date(),
      intent,
      sentiment
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setCharacterAnimation('thinking');

    // Update visitor profile
    updateVisitorProfile(inputMessage, intent);

    try {
      const context = buildEnhancedContext();
      const relatedCollections = findRelatedCollections(inputMessage);

      // Enhanced system prompt with intelligent behavior
      const systemPrompt = `Anda adalah Asisten Cerdas Museum (Intelligent Service Assistant) untuk ${museumInfo.nama_museum}.

PERSONALITY:
- Proaktif dan membantu
- Personal dan ramah
- Memberikan rekomendasi yang relevan
- Context-aware tentang percakapan sebelumnya

CAPABILITIES:
- Menjawab pertanyaan tentang museum
- Memberikan rekomendasi personal
- Memandu tur virtual
- Menyarankan koleksi terkait

CONTEXT:
${context}

USER INTENT: ${intent}
USER SENTIMENT: ${sentiment}

INSTRUCTIONS:
- Jawab dalam Bahasa Indonesia yang natural dan ramah
- Jika intent "recommendation", berikan 2-3 rekomendasi spesifik
- Jika intent "tour", tawarkan panduan step-by-step
- Jika ada koleksi terkait, sebutkan dan jelaskan
- Akhiri dengan pertanyaan engaging untuk melanjutkan percakapan
- Maksimal 150 kata`;

      const aiMessages = [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-4).map(m => ({
          role: m.role,
          content: m.content
        })),
        { role: 'user', content: userMessage.content }
      ];

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0c5ffbd5/ai-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          messages: aiMessages,
          context: context,
          intent: intent,
          visitorProfile: visitorProfile
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `API Error: ${response.status}`);
      }

      // Calculate response time
      const responseTime = Date.now() - questionStartTime;
      setAnalytics(prev => ({
        ...prev,
        avgResponseTime: prev.totalQuestions > 0 
          ? (prev.avgResponseTime * (prev.totalQuestions - 1) + responseTime) / prev.totalQuestions
          : responseTime
      }));

      // Generate smart suggestions for next questions
      const nextSuggestions = generateContextualSuggestions(intent, userMessage.content);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.data?.content || 'Maaf, terjadi kesalahan. Silakan coba lagi.',
        timestamp: new Date(),
        intent: intent,
        suggestions: nextSuggestions,
        relatedCollections: relatedCollections.length > 0 ? relatedCollections : undefined
      };

      setCharacterAnimation('talking');
      setMessages(prev => [...prev, assistantMessage]);

      setTimeout(() => {
        setCharacterAnimation('idle');
      }, 2000);

    } catch (error) {
      console.error('Error calling AI:', error);

      const fallbackResponse = generateIntelligentFallback(inputMessage, intent);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallbackResponse,
        timestamp: new Date(),
        intent: intent
      };

      setMessages(prev => [...prev, assistantMessage]);
      setCharacterAnimation('idle');

      toast.error('Mode offline - Menggunakan intelligent fallback');
    } finally {
      setIsLoading(false);
    }
  };

  // Generate contextual suggestions
  const generateContextualSuggestions = (intent: string, lastQuestion: string): string[] => {
    const suggestions: string[] = [];

    switch (intent) {
      case 'collection':
        suggestions.push(
          'Ceritakan sejarah koleksi ini',
          'Koleksi apa yang serupa?',
          'Bagaimana cara merawatnya?'
        );
        break;
      case 'recommendation':
        suggestions.push(
          'Rekomendasi lainnya',
          'Koleksi paling populer',
          'Tour terbaik untuk pemula'
        );
        break;
      case 'tour':
        suggestions.push(
          'Mulai tur dari mana?',
          'Berapa lama durasi tur?',
          'Highlight yang wajib dilihat'
        );
        break;
      case 'education':
        suggestions.push(
          'Materi untuk pelajar',
          'Aktivitas interaktif',
          'Kuis tentang museum'
        );
        break;
      default:
        suggestions.push(
          'Rekomendasi untuk saya',
          'Apa yang sedang populer?',
          'Ceritakan sejarah museum'
        );
    }

    return suggestions.slice(0, 3);
  };

  // Intelligent fallback with intent-based responses
  const generateIntelligentFallback = (question: string, intent: string): string => {
    const lowerQ = question.toLowerCase();

    switch (intent) {
      case 'recommendation':
        const topCollections = collections.slice(0, 3);
        return `Berdasarkan profil Anda, saya rekomendasikan:\n\n${topCollections.map((c, i) => `${i + 1}. **${c.nama_koleksi}**\n   ${c.deskripsi?.substring(0, 60)}...`).join('\n\n')}\n\nMau tahu lebih detail tentang salah satunya? 😊`;

      case 'tour':
        return `🎯 **Rekomendasi Tur Virtual:**\n\n${categories.slice(0, 3).map((c, i) => `**${i + 1}. ${c.nama_kategori}**\n   Mulai dari ruang ini untuk pengalaman terbaik`).join('\n\n')}\n\nMulai dari ruang mana? 🏛️`;

      case 'collection':
        return `Museum kami memiliki **${collections.length} koleksi** yang tersebar di **${categories.length} ruang**.\n\n🌟 Koleksi populer:\n${collections.slice(0, 3).map(c => `• ${c.nama_koleksi}`).join('\n')}\n\nMau eksplor koleksi tertentu?`;

      case 'schedule':
        return `📅 **Informasi Kunjungan:**\n\n⏰ ${museumInfo.jam_operasional || 'Senin-Jumat: 08.00-16.00 WIB'}\n📍 ${museumInfo.alamat || 'Banjarmasin, Kalimantan Selatan'}\n🎫 Tiket: **GRATIS**\n\nAda pertanyaan lain tentang kunjungan Anda?`;

      case 'education':
        return `📚 **Materi Edukasi Tersedia:**\n\nKami punya **${materials.length} materi pembelajaran** yang bisa Anda akses!\n\nTopik meliputi sejarah, budaya, dan artefak. Mau akses materi tertentu? 🎓`;

      default:
        return `Terima kasih atas pertanyaan Anda! 😊\n\nSaya siap membantu dengan:\n✨ Rekomendasi personal\n🏛️ Panduan tur museum\n📚 Materi edukasi\n🔍 Informasi koleksi\n\nApa yang ingin Anda ketahui?`;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleFeedback = (messageId: string, feedback: 'helpful' | 'not_helpful') => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, feedback } : msg
    ));

    // Update satisfaction rate
    setAnalytics(prev => {
      const totalFeedbacks = messages.filter(m => m.feedback).length + 1;
      const helpfulCount = messages.filter(m => m.feedback === 'helpful').length + (feedback === 'helpful' ? 1 : 0);
      const newRate = Math.round((helpfulCount / totalFeedbacks) * 100);
      
      return { ...prev, satisfactionRate: newRate };
    });

    toast.success(
      feedback === 'helpful' 
        ? '✅ Terima kasih atas feedback positif Anda!' 
        : '📝 Feedback Anda membantu kami berkembang'
    );
  };

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={`fixed ${isMinimized ? 'bottom-4 right-4 w-80' : 'inset-4 md:inset-8 lg:inset-16'} z-50`}
      >
        <Card className="h-full flex flex-col shadow-2xl border-2 border-yellow-600 bg-gradient-to-br from-white to-yellow-50">
          {/* Header */}
          <CardHeader className="bg-gradient-to-r from-yellow-600 via-yellow-700 to-yellow-600 text-white flex flex-row items-center justify-between space-y-0 p-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg">
                  <Bot className="w-7 h-7 text-yellow-600" />
                  <Sparkles className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
                </div>
                <motion.div
                  className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full ${
                    characterAnimation === 'talking' ? 'bg-green-400' :
                    characterAnimation === 'thinking' ? 'bg-blue-400' :
                    'bg-gray-300'
                  }`}
                  animate={{
                    scale: characterAnimation !== 'idle' ? [1, 1.2, 1] : 1
                  }}
                  transition={{ repeat: characterAnimation !== 'idle' ? Infinity : 0, duration: 0.6 }}
                />
              </div>
              <div>
                <CardTitle className="text-lg font-bold flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Intelligent Assistant
                </CardTitle>
                <p className="text-xs text-yellow-100 mt-1">
                  {characterAnimation === 'talking' ? 'Sedang berbicara...' :
                   characterAnimation === 'thinking' ? 'Sedang berpikir...' :
                   `${analytics.totalQuestions} pertanyaan • ${formatDuration(analytics.sessionDuration)}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {onToggleMinimize && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onToggleMinimize}
                  className="text-white hover:bg-yellow-700 h-8 w-8 p-0"
                >
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="text-white hover:bg-yellow-700 h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>

          {!isMinimized && (
            <>
              {/* Engagement Stats */}
              {visitorProfile && (
                <div className="bg-gradient-to-r from-yellow-100 to-yellow-50 p-3 border-b border-yellow-200">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-600" />
                        <span className="text-gray-700 font-medium">{analytics.satisfactionRate}% Satisfaction</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Lightbulb className="w-3 h-3 text-yellow-600" />
                        <span className="text-gray-700 font-medium">Level {Math.floor(visitorProfile.engagementLevel / 20) + 1}</span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="bg-yellow-200 text-yellow-800 text-xs">
                      {visitorProfile.engagementLevel}% Engaged
                    </Badge>
                  </div>
                  <Progress value={visitorProfile.engagementLevel} className="h-1.5 mt-2" />
                </div>
              )}

              {/* Tabs */}
              <Tabs value={activeView} onValueChange={(v) => setActiveView(v as any)} className="flex-1 flex flex-col overflow-hidden">
                <TabsList className="grid w-full grid-cols-3 m-2">
                  <TabsTrigger value="chat" className="text-xs">
                    <MessageCircle className="w-3 h-3 mr-1" />
                    Chat
                  </TabsTrigger>
                  <TabsTrigger value="recommendations" className="text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Rekomendasi
                  </TabsTrigger>
                  <TabsTrigger value="insights" className="text-xs">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Insights
                  </TabsTrigger>
                </TabsList>

                {/* Chat Tab */}
                <TabsContent value="chat" className="flex-1 overflow-hidden m-0">
                  <CardContent className="h-full overflow-hidden p-0 flex flex-col">
                    <ScrollArea className="flex-1 p-4">
                      <div className="space-y-4">
                        {messages.map((message) => (
                          <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`flex gap-2 max-w-[85%] ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                                message.role === 'user' ? 'bg-black' : 'bg-gradient-to-br from-yellow-500 to-yellow-600'
                              }`}>
                                {message.role === 'user' ? 
                                  <User className="w-5 h-5 text-white" /> : 
                                  <Bot className="w-5 h-5 text-white" />
                                }
                              </div>
                              <div className="flex flex-col gap-2 flex-1">
                                <div className={`rounded-2xl px-4 py-3 ${
                                  message.role === 'user' 
                                    ? 'bg-black text-white' 
                                    : 'bg-yellow-100 text-gray-800 border border-yellow-200'
                                }`}>
                                  <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                                  {message.intent && message.role === 'user' && (
                                    <Badge variant="outline" className="mt-2 text-xs">
                                      {message.intent}
                                    </Badge>
                                  )}
                                  <p className={`text-xs mt-2 ${
                                    message.role === 'user' ? 'text-gray-400' : 'text-gray-500'
                                  }`}>
                                    {message.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>

                                {/* Related Collections */}
                                {message.relatedCollections && message.relatedCollections.length > 0 && (
                                  <div className="space-y-1">
                                    <p className="text-xs text-gray-500 font-medium px-2">Koleksi Terkait:</p>
                                    {message.relatedCollections.map(col => (
                                      <Button
                                        key={col.id}
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                          if (onNavigateToCollection) {
                                            onNavigateToCollection(col.id);
                                          }
                                        }}
                                        className="w-full justify-start text-left h-auto py-2 px-3 border-yellow-300 hover:bg-yellow-50 text-xs"
                                      >
                                        <MapPin className="w-3 h-3 mr-2 flex-shrink-0" />
                                        <span className="truncate">{col.nama_koleksi}</span>
                                      </Button>
                                    ))}
                                  </div>
                                )}

                                {/* Quick Suggestions */}
                                {message.suggestions && message.suggestions.length > 0 && message.role === 'assistant' && (
                                  <div className="flex flex-wrap gap-1">
                                    {message.suggestions.map((suggestion, idx) => (
                                      <Button
                                        key={idx}
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setInputMessage(suggestion)}
                                        className="text-xs h-7 px-3 bg-white border border-yellow-200 hover:bg-yellow-50 text-yellow-800"
                                      >
                                        {suggestion}
                                      </Button>
                                    ))}
                                  </div>
                                )}

                                {/* Feedback buttons */}
                                {message.role === 'assistant' && !message.feedback && (
                                  <div className="flex gap-2 px-2">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleFeedback(message.id, 'helpful')}
                                      className="text-xs h-7 px-2 hover:bg-green-50"
                                    >
                                      <ThumbsUp className="w-3 h-3 mr-1" />
                                      Membantu
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleFeedback(message.id, 'not_helpful')}
                                      className="text-xs h-7 px-2 hover:bg-red-50"
                                    >
                                      <ThumbsDown className="w-3 h-3 mr-1" />
                                      Tidak
                                    </Button>
                                  </div>
                                )}

                                {message.feedback && (
                                  <Badge 
                                    variant={message.feedback === 'helpful' ? 'default' : 'secondary'}
                                    className="text-xs w-fit"
                                  >
                                    {message.feedback === 'helpful' ? '✅ Membantu' : '📝 Feedback diterima'}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))}

                        {isLoading && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex justify-start"
                          >
                            <div className="flex gap-2 items-center">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center">
                                <Bot className="w-5 h-5 text-white" />
                              </div>
                              <div className="bg-yellow-100 rounded-2xl px-4 py-3 border border-yellow-200">
                                <div className="flex gap-1">
                                  <motion.div 
                                    className="w-2 h-2 bg-yellow-600 rounded-full"
                                    animate={{ y: [0, -5, 0] }}
                                    transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
                                  />
                                  <motion.div 
                                    className="w-2 h-2 bg-yellow-600 rounded-full"
                                    animate={{ y: [0, -5, 0] }}
                                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
                                  />
                                  <motion.div 
                                    className="w-2 h-2 bg-yellow-600 rounded-full"
                                    animate={{ y: [0, -5, 0] }}
                                    transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
                                  />
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}

                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>

                    {/* Input Area */}
                    <div className="p-4 border-t border-gray-200 bg-white">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setIsListening(!isListening);
                            toast.info('Voice input akan segera tersedia! 🎤');
                          }}
                          className={`px-3 ${isListening ? 'bg-red-50 border-red-300' : 'border-yellow-300'}`}
                        >
                          <Mic className={`w-4 h-4 ${isListening ? 'text-red-600' : ''}`} />
                        </Button>
                        <Input
                          value={inputMessage}
                          onChange={(e) => setInputMessage(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder="Tanyakan apa saja..."
                          className="flex-1 border-yellow-300 focus-visible:ring-yellow-600"
                          disabled={isLoading}
                        />
                        <Button
                          onClick={sendMessage}
                          disabled={!inputMessage.trim() || isLoading}
                          className="bg-yellow-600 hover:bg-yellow-700 text-white px-4"
                        >
                          {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        Enter untuk kirim • AI akan belajar dari setiap interaksi
                      </p>
                    </div>
                  </CardContent>
                </TabsContent>

                {/* Recommendations Tab */}
                <TabsContent value="recommendations" className="flex-1 overflow-hidden m-0">
                  <ScrollArea className="h-full p-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="w-5 h-5 text-yellow-600" />
                        <h3 className="font-bold text-gray-800">Rekomendasi Personal</h3>
                      </div>

                      {smartSuggestions.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <Lightbulb className="w-12 h-12 mx-auto mb-3 text-yellow-400" />
                          <p className="text-sm">Mulai bertanya untuk mendapat rekomendasi personal!</p>
                        </div>
                      )}

                      {smartSuggestions.map((suggestion, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 }}
                        >
                          <Card 
                            className="cursor-pointer hover:shadow-lg transition-all border-yellow-200 hover:border-yellow-400"
                            onClick={suggestion.action}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center flex-shrink-0">
                                  {suggestion.type === 'collection' && <BookOpen className="w-5 h-5 text-white" />}
                                  {suggestion.type === 'room' && <MapPin className="w-5 h-5 text-white" />}
                                  {suggestion.type === 'learning' && <Star className="w-5 h-5 text-white" />}
                                  {suggestion.type === 'tour' && <Clock className="w-5 h-5 text-white" />}
                                </div>
                                <div className="flex-1">
                                  <h4 className="font-semibold text-gray-800 text-sm mb-1">{suggestion.title}</h4>
                                  <p className="text-xs text-gray-600 mb-2">{suggestion.description}</p>
                                  <div className="flex items-center gap-2">
                                    <Progress value={suggestion.relevanceScore} className="h-1.5 flex-1" />
                                    <span className="text-xs font-medium text-yellow-700">{suggestion.relevanceScore}%</span>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {/* Insights Tab */}
                <TabsContent value="insights" className="flex-1 overflow-hidden m-0">
                  <ScrollArea className="h-full p-4">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <TrendingUp className="w-5 h-5 text-yellow-600" />
                        <h3 className="font-bold text-gray-800">Insights & Analytics</h3>
                      </div>

                      {/* Session Stats */}
                      <Card className="border-yellow-200">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-sm">Statistik Sesi</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total Pertanyaan</span>
                            <Badge variant="secondary">{analytics.totalQuestions}</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Durasi Sesi</span>
                            <Badge variant="secondary">{formatDuration(analytics.sessionDuration)}</Badge>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Tingkat Kepuasan</span>
                            <Badge className="bg-green-100 text-green-800">{analytics.satisfactionRate}%</Badge>
                          </div>
                          {analytics.avgResponseTime > 0 && (
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Avg Response Time</span>
                              <Badge variant="outline">{Math.round(analytics.avgResponseTime)}ms</Badge>
                            </div>
                          )}
                        </CardContent>
                      </Card>

                      {/* Visitor Profile */}
                      {visitorProfile && (
                        <Card className="border-yellow-200">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Profil Anda</CardTitle>
                          </CardHeader>
                          <CardContent className="space-y-3">
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-sm text-gray-600">Engagement Level</span>
                                <span className="text-sm font-bold text-yellow-700">{visitorProfile.engagementLevel}%</span>
                              </div>
                              <Progress value={visitorProfile.engagementLevel} className="h-2" />
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-gray-600">Koleksi Dilihat</span>
                              <Badge variant="secondary">{visitorProfile.collectionsViewed.length}</Badge>
                            </div>
                            {visitorProfile.topicsInterested.length > 0 && (
                              <div>
                                <span className="text-sm text-gray-600 block mb-2">Minat Anda:</span>
                                <div className="flex flex-wrap gap-1">
                                  {visitorProfile.topicsInterested.slice(0, 6).map((topic, idx) => (
                                    <Badge key={idx} variant="outline" className="text-xs capitalize">
                                      {topic}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {/* Popular Topics */}
                      {analytics.popularTopics.length > 0 && (
                        <Card className="border-yellow-200">
                          <CardHeader className="pb-3">
                            <CardTitle className="text-sm">Topik Populer Sesi Ini</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-2">
                              {analytics.popularTopics.slice(0, 5).map((topic, idx) => (
                                <div key={idx} className="flex items-center gap-3">
                                  <Badge className="bg-yellow-600 text-white w-6 h-6 flex items-center justify-center p-0 rounded-full text-xs">
                                    {idx + 1}
                                  </Badge>
                                  <span className="text-sm text-gray-700 flex-1 capitalize">{topic.topic}</span>
                                  <Badge variant="secondary" className="text-xs">{topic.count}x</Badge>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      {/* Tips */}
                      <Card className="border-blue-200 bg-blue-50">
                        <CardContent className="p-4">
                          <div className="flex gap-3">
                            <Lightbulb className="w-5 h-5 text-blue-600 flex-shrink-0" />
                            <div>
                              <h4 className="font-semibold text-sm text-blue-900 mb-1">Tips Interaksi</h4>
                              <p className="text-xs text-blue-700">
                                Semakin banyak Anda bertanya, semakin personal rekomendasi yang diberikan! Engagement level Anda akan naik dan membuka insights lebih dalam.
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </ScrollArea>
                </TabsContent>
              </Tabs>
            </>
          )}
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}