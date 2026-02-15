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
  Lightbulb
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  intent?: string;
}

interface VisitorProfile {
  questionsAsked: number;
  interests: string[];
  visitDuration: number;
}

export function LeanIntelligentAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [visitorProfile, setVisitorProfile] = useState<VisitorProfile>({
    questionsAsked: 0,
    interests: [],
    visitDuration: 0
  });
  const [startTime] = useState(new Date());
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { categories, collections, materials } = useMuseumData();

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Update visit duration
  useEffect(() => {
    const interval = setInterval(() => {
      const duration = Math.floor((new Date().getTime() - startTime.getTime()) / 1000 / 60);
      setVisitorProfile(prev => ({ ...prev, visitDuration: duration }));
    }, 60000);
    return () => clearInterval(interval);
  }, [startTime]);

  // Initial greeting
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: '👋 Selamat datang di Museum Lambung Mangkurat! Saya asisten pintar yang siap membantu Anda menjelajahi museum. Tanyakan apa saja tentang koleksi, jam operasional, atau sejarah museum!',
        timestamp: new Date()
      }]);
    }
  }, [isOpen]);

  // Detect intent from message
  const detectIntent = (message: string): string => {
    const msg = message.toLowerCase();
    
    if (msg.includes('jam') || msg.includes('buka') || msg.includes('tutup') || msg.includes('operasional')) {
      return 'schedule';
    }
    if (msg.includes('dimana') || msg.includes('lokasi') || msg.includes('alamat') || msg.includes('maps')) {
      return 'location';
    }
    if (msg.includes('tiket') || msg.includes('harga') || msg.includes('bayar')) {
      return 'ticket';
    }
    if (msg.includes('koleksi') || msg.includes('artifact') || msg.includes('pameran')) {
      return 'collection';
    }
    if (msg.includes('rekomen') || msg.includes('saran') || msg.includes('sebaiknya')) {
      return 'recommendation';
    }
    if (msg.includes('tur') || msg.includes('panduan') || msg.includes('guide')) {
      return 'tour';
    }
    
    return 'general';
  };

  // Build context from museum data
  const buildContext = (): string => {
    const museumInfo = `Museum Lambung Mangkurat adalah museum provinsi Kalimantan Selatan.
    
INFORMASI PENTING:
- Jam Buka: Senin-Jumat, 08.00-16.00 WITA
- Hari Tutup: Sabtu, Minggu, dan hari libur nasional
- Tiket Masuk: GRATIS untuk semua pengunjung
- Lokasi: Jl. Ahmad Yani Km. 35.5, Banjarbaru, Kalimantan Selatan
- Telepon: (0511) 4774517
- Fasilitas: Ruang pameran, area parkir, toilet, mushola, taman, area foto

KOLEKSI MUSEUM:
Museum memiliki ${categories.length} ruang pameran dengan ${collections.length} koleksi utama:
${categories.slice(0, 5).map(cat => `- ${cat.nama_kategori}: ${collections.filter(c => c.kategori_id === cat.id).length} koleksi`).join('\n')}

KOLEKSI UNGGULAN:
${collections.slice(0, 5).map(col => `- ${col.nama_koleksi} (${col.tahun_koleksi}): ${col.deskripsi_koleksi?.substring(0, 100)}...`).join('\n')}`;

    return museumInfo;
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
      intent: detectIntent(input)
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Update visitor profile
    setVisitorProfile(prev => {
      const newProfile = {
        questionsAsked: prev.questionsAsked + 1,
        interests: [...new Set([...prev.interests, userMessage.intent || 'general'])],
        visitDuration: prev.visitDuration
      };
      return newProfile;
    });

    try {
      const context = buildContext();
      
      const systemPrompt = {
        role: 'system',
        content: `Anda adalah asisten virtual Museum Lambung Mangkurat yang ramah dan berpengetahuan luas.

KONTEKS MUSEUM:
${context}

PANDUAN MENJAWAB:
1. Jawab dengan ramah dan informatif dalam Bahasa Indonesia
2. Gunakan emoji untuk membuat percakapan lebih menarik
3. Berikan informasi spesifik dari data museum di atas
4. Jika ditanya rekomendasi, sarankan koleksi yang relevan
5. Jika ditanya jam/lokasi, gunakan informasi yang akurat
6. Jika tidak tahu, akui dengan jujur dan tawarkan bantuan lain
7. Maksimal 3-4 paragraf, jelas dan padat

KARAKTER: Profesional namun hangat, seperti pemandu museum yang berpengalaman.`
      };

      const conversationMessages = [
        systemPrompt,
        ...messages.map(m => ({ role: m.role, content: m.content })),
        { role: 'user', content: input }
      ];

      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0c5ffbd5/ai-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          messages: conversationMessages,
          context: context,
          intent: userMessage.intent,
          visitorProfile: visitorProfile
        })
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Gagal mendapatkan respons dari AI');
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.data.content,
        timestamp: new Date(),
        intent: userMessage.intent
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (error: any) {
      console.error('Error sending message:', error);
      toast.error('Maaf, terjadi kesalahan. Silakan coba lagi.');
      
      // Fallback response
      const fallbackMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Maaf, saya sedang mengalami gangguan. Untuk informasi lebih lanjut, silakan hubungi staff museum atau lihat informasi dasar di aplikasi ini. 📱',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, fallbackMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Quick suggestions
  const quickSuggestions = [
    { icon: '🕐', text: 'Jam operasional?', query: 'Jam operasional museum apa?' },
    { icon: '🎫', text: 'Harga tiket?', query: 'Berapa harga tiket masuk?' },
    { icon: '🏛️', text: 'Koleksi apa saja?', query: 'Apa saja koleksi yang ada di museum?' },
    { icon: '📍', text: 'Lokasinya dimana?', query: 'Dimana lokasi museum?' }
  ];

  const handleQuickSuggestion = (query: string) => {
    setInput(query);
    setTimeout(() => sendMessage(), 100);
  };

  if (!isOpen) {
    return (
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Button
          onClick={() => setIsOpen(true)}
          className="h-16 w-16 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 shadow-xl"
        >
          <div className="relative">
            <Bot className="h-7 w-7 text-black" />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-1 -right-1 h-3 w-3 bg-green-400 rounded-full"
            />
          </div>
        </Button>
      </motion.div>
    );
  }

  if (isMinimized) {
    return (
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed bottom-6 right-6 z-50"
      >
        <Card className="shadow-2xl border-2 border-yellow-500 bg-white">
          <CardHeader className="p-4 bg-gradient-to-r from-yellow-500 to-yellow-600">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-5 w-5 text-black" />
                <span className="font-bold text-black text-sm">Asisten Museum</span>
                <Badge variant="outline" className="bg-green-400 text-black border-green-500 text-xs">
                  Online
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsMinimized(false)}
                  className="h-7 w-7 p-0 hover:bg-yellow-400"
                >
                  <Maximize2 className="h-4 w-4 text-black" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="h-7 w-7 p-0 hover:bg-red-400"
                >
                  <X className="h-4 w-4 text-black" />
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.8, opacity: 0, y: 20 }}
      className="fixed bottom-6 right-6 z-50 w-[420px] max-w-[95vw]"
    >
      <Card className="shadow-2xl border-2 border-yellow-500 bg-white h-[600px] max-h-[85vh] flex flex-col">
        {/* Header */}
        <CardHeader className="p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 border-b-2 border-yellow-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Bot className="h-6 w-6 text-black" />
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="absolute -bottom-1 -right-1 h-2.5 w-2.5 bg-green-400 rounded-full border border-black"
                />
              </div>
              <div>
                <h3 className="font-bold text-black flex items-center gap-2">
                  Asisten Museum <Sparkles className="h-4 w-4" />
                </h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <Badge variant="outline" className="bg-green-400 text-black border-green-500 text-xs h-5">
                    Online
                  </Badge>
                  <span className="text-xs text-black/70">
                    {visitorProfile.questionsAsked} pertanyaan
                  </span>
                </div>
              </div>
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsMinimized(true)}
                className="h-8 w-8 p-0 hover:bg-yellow-400"
              >
                <Minimize2 className="h-4 w-4 text-black" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(false)}
                className="h-8 w-8 p-0 hover:bg-red-400"
              >
                <X className="h-4 w-4 text-black" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {/* Messages */}
        <CardContent className="flex-1 p-0 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              <AnimatePresence>
                {messages.map((message, index) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-5 w-5 text-black" />
                      </div>
                    )}
                    
                    <div className={`max-w-[75%] ${message.role === 'user' ? 'order-1' : ''}`}>
                      <div className={`rounded-2xl p-3 ${
                        message.role === 'user'
                          ? 'bg-yellow-500 text-black'
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                      </div>
                      <div className="flex items-center gap-2 mt-1 px-2">
                        <span className="text-xs text-gray-500">
                          {message.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {message.intent && (
                          <Badge variant="outline" className="text-xs h-4 px-1.5">
                            {message.intent}
                          </Badge>
                        )}
                      </div>
                    </div>

                    {message.role === 'user' && (
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center flex-shrink-0">
                        <User className="h-5 w-5 text-black" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>

              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-black" />
                  </div>
                  <div className="bg-gray-100 rounded-2xl p-3">
                    <Loader2 className="h-5 w-5 animate-spin text-yellow-600" />
                  </div>
                </motion.div>
              )}

              {messages.length === 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="space-y-2 mt-4"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Lightbulb className="h-4 w-4 text-yellow-600" />
                    <p className="text-xs font-medium text-gray-600">Pertanyaan cepat:</p>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {quickSuggestions.map((suggestion, idx) => (
                      <Button
                        key={idx}
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuickSuggestion(suggestion.query)}
                        className="h-auto py-2 px-3 text-left justify-start hover:bg-yellow-50 hover:border-yellow-500"
                      >
                        <span className="mr-2">{suggestion.icon}</span>
                        <span className="text-xs">{suggestion.text}</span>
                      </Button>
                    ))}
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t bg-gray-50">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Tanyakan sesuatu..."
                disabled={isLoading}
                className="flex-1 border-gray-300 focus:border-yellow-500 focus:ring-yellow-500"
              />
              <Button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-black"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Powered by AI • {visitorProfile.visitDuration} menit kunjungan
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
