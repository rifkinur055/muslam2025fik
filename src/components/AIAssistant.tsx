import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Badge } from './ui/badge';
import { useMuseumData } from './MuseumDataContext';
import { toast } from 'sonner@2.0.3';
import { Send, Bot, User, Loader2, X, Minimize2, Maximize2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
}

export function AIAssistant({ isOpen, onClose, isMinimized = false, onToggleMinimize }: AIAssistantProps) {
  const { collections, categories, materials, museumInfo, knowledgeBase } = useMuseumData();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [characterAnimation, setCharacterAnimation] = useState<'idle' | 'talking' | 'thinking'>('idle');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Welcome message on first load
  useEffect(() => {
    if (messages.length === 0 && isOpen) {
      setMessages([{
        id: '1',
        role: 'assistant',
        content: `Halo! Selamat datang di ${museumInfo.nama_museum}! 👋\n\nSaya asisten virtual museum yang siap membantu Anda. Saya dapat menjawab pertanyaan tentang:\n\n✨ Koleksi museum kami\n📚 Sejarah dan informasi museum\n🎨 Ruang-ruang pameran\n🗺️ Lokasi koleksi tertentu\n📖 Materi edukasi\n\nSilakan tanyakan apa saja tentang museum!`,
        timestamp: new Date()
      }]);
    }
  }, [isOpen, museumInfo.nama_museum]);

  // Build context from museum data and knowledge base
  const buildContext = (): string => {
    let context = '';
    
    // Museum Info - compact version
    context += `Museum: ${museumInfo.nama_museum}\n`;
    context += `Lokasi: ${museumInfo.alamat || 'Banjarmasin, Kalimantan Selatan'}\n`;
    context += `Jam: ${museumInfo.jam_operasional || 'Senin-Jumat 08.00-16.00 WITA'}\n`;
    context += `Tiket: GRATIS\n\n`;

    // Knowledge Base - prioritize this as it's most important
    if (knowledgeBase && knowledgeBase.length > 0) {
      context += `FAQ:\n`;
      const activeKB = knowledgeBase.filter(kb => kb.is_active).slice(0, 10);
      activeKB.forEach(kb => {
        // Clean special characters
        const cleanQ = kb.pertanyaan.replace(/[\r\n]+/g, ' ').trim();
        const cleanA = kb.jawaban.replace(/[\r\n]+/g, ' ').trim();
        context += `Q: ${cleanQ}\nA: ${cleanA}\n\n`;
      });
    }

    // Collections - very limited
    if (collections && collections.length > 0) {
      context += `Koleksi (${collections.length} total):\n`;
      collections.slice(0, 8).forEach(col => {
        const category = categories.find(c => c.id === col.kategori_id);
        context += `- ${col.nama_koleksi} (${category?.nama_kategori || 'Lainnya'})\n`;
      });
      context += '\n';
    }

    // Limit to 3000 chars max to prevent token overflow
    if (context.length > 3000) {
      context = context.substring(0, 3000);
    }

    return context;
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setCharacterAnimation('thinking');

    try {
      // Build context from museum data
      const context = buildContext();

      // Prepare messages for AI - simplified to reduce token usage
      const systemPrompt = `Anda asisten virtual ${museumInfo.nama_museum}. Jawab dalam Bahasa Indonesia.\n\nData Museum:\n${context}\n\nJawab pertanyaan berdasarkan data di atas. Jika tidak tahu, sarankan tanya ke petugas museum.`;

      const aiMessages = [
        {
          role: 'system',
          content: systemPrompt
        },
        // Only send last 3 messages to reduce token usage
        ...messages.slice(-3).map(m => ({
          role: m.role,
          content: m.content
        })),
        {
          role: 'user',
          content: userMessage.content
        }
      ];

      console.log('Sending AI request with', aiMessages.length, 'messages');
      console.log('System prompt length:', systemPrompt.length);

      // Call server endpoint instead of directly calling Groq API
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-0c5ffbd5/ai-chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify({
          messages: aiMessages,
          context: context
        })
      });

      const data = await response.json();
      
      console.log('AI response status:', response.status);
      console.log('AI response data:', data);

      if (!response.ok || !data.success) {
        console.error('AI Error details:', data);
        throw new Error(data.message || data.details || `API Error: ${response.status}`);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.data?.content || 'Maaf, terjadi kesalahan. Silakan coba lagi.',
        timestamp: new Date()
      };

      setCharacterAnimation('talking');
      setMessages(prev => [...prev, assistantMessage]);
      
      // Return to idle after talking
      setTimeout(() => {
        setCharacterAnimation('idle');
      }, 2000);

    } catch (error) {
      console.error('Error calling AI:', error);
      
      // Fallback to simple keyword-based response
      const fallbackResponse = generateFallbackResponse(inputMessage);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: fallbackResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      setCharacterAnimation('idle');
      
      toast.error('Koneksi AI terganggu, menggunakan mode offline');
    } finally {
      setIsLoading(false);
    }
  };

  // Fallback response when API is not available
  const generateFallbackResponse = (question: string): string => {
    const lowerQ = question.toLowerCase();

    // Check for collection queries
    if (lowerQ.includes('koleksi') || lowerQ.includes('pameran') || lowerQ.includes('artifact')) {
      const collectionNames = collections.slice(0, 5).map(c => c.nama_koleksi).join(', ');
      return `Museum kami memiliki ${collections.length} koleksi yang tersebar di ${categories.length} ruang berbeda. Beberapa koleksi unggulan: ${collectionNames}. Untuk informasi lebih detail, silakan hubungi petugas museum atau jelajahi menu Koleksi.`;
    }

    // Check for museum info queries
    if (lowerQ.includes('jam') || lowerQ.includes('buka') || lowerQ.includes('tutup') || lowerQ.includes('operasional')) {
      return `${museumInfo.nama_museum} buka ${museumInfo.jam_operasional || 'Senin-Jumat: 08.00-16.00 WIB'}. 📍 Lokasi: ${museumInfo.alamat || 'Banjarmasin, Kalimantan Selatan'}`;
    }

    // Check for room/category queries
    if (lowerQ.includes('ruang') || lowerQ.includes('kategori') || lowerQ.includes('lokasi')) {
      const categoryNames = categories.map(c => c.nama_kategori).join(', ');
      return `Museum kami memiliki ${categories.length} ruang pameran: ${categoryNames}. Setiap ruang menampilkan koleksi dengan tema khusus. 🏛️`;
    }

    // Check for materials/education queries
    if (lowerQ.includes('edukasi') || lowerQ.includes('belajar') || lowerQ.includes('materi')) {
      return `Kami menyediakan ${materials.length} materi edukasi untuk menambah wawasan Anda tentang sejarah dan budaya. Silakan jelajahi menu Pembelajaran Interaktif untuk akses ke semua materi. 📚`;
    }

    // Default response
    return `Terima kasih atas pertanyaan Anda tentang "${question}". Saat ini sistem AI sedang offline. Saya sarankan untuk:\n\n1. Jelajahi menu Koleksi untuk melihat ${collections.length} artifact kami\n2. Buka menu Pembelajaran untuk ${materials.length} materi edukasi\n3. Hubungi petugas museum untuk informasi lebih detail\n\nAda yang bisa saya bantu lainnya? 😊`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Suggested questions
  const suggestedQuestions = [
    "Koleksi apa saja yang ada di museum?",
    "Jam operasional museum?",
    "Ruang apa saja yang tersedia?",
    "Ceritakan tentang sejarah museum"
  ];

  const askSuggestedQuestion = (question: string) => {
    setInputMessage(question);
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
          <CardHeader className="bg-gradient-to-r from-yellow-600 to-yellow-700 text-white flex flex-row items-center justify-between space-y-0 p-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg">
                  <Bot className="w-7 h-7 text-yellow-600" />
                  <Sparkles className="w-4 h-4 text-yellow-500 absolute -top-1 -right-1 animate-pulse" />
                </div>
                {/* Character animation indicator */}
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
                <CardTitle className="text-lg font-bold">Asisten Museum Virtual</CardTitle>
                <p className="text-xs text-yellow-100 mt-1">
                  {characterAnimation === 'talking' ? 'Sedang berbicara...' :
                   characterAnimation === 'thinking' ? 'Sedang berpikir...' :
                   'Siap membantu Anda'}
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
              {/* Character Animation Area - Placeholder for your custom character */}
              <div className="bg-gradient-to-b from-yellow-100 to-white p-6 border-b border-yellow-200">
                <div className="flex flex-col items-center justify-center">
                  {/* This is where your custom character animation will go */}
                  <motion.div
                    className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center shadow-xl mb-3"
                    animate={{
                      scale: characterAnimation === 'talking' ? [1, 1.05, 1] : 
                             characterAnimation === 'thinking' ? [1, 0.98, 1] : 1,
                      rotate: characterAnimation === 'thinking' ? [0, -2, 2, 0] : 0
                    }}
                    transition={{ 
                      repeat: characterAnimation !== 'idle' ? Infinity : 0, 
                      duration: characterAnimation === 'talking' ? 0.5 : 1.5 
                    }}
                  >
                    {/* Replace this with your custom character component */}
                    <Bot className="w-16 h-16 text-white" />
                  </motion.div>
                  <Badge variant="secondary" className="bg-yellow-200 text-yellow-800 border-yellow-300">
                    💡 Ganti dengan karakter animasi Anda
                  </Badge>
                </div>
              </div>

              {/* Messages Area */}
              <CardContent className="flex-1 overflow-hidden p-0">
                <ScrollArea className="h-full p-4">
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
                            message.role === 'user' ? 'bg-black' : 'bg-yellow-600'
                          }`}>
                            {message.role === 'user' ? 
                              <User className="w-5 h-5 text-white" /> : 
                              <Bot className="w-5 h-5 text-white" />
                            }
                          </div>
                          <div className={`rounded-2xl px-4 py-3 ${
                            message.role === 'user' 
                              ? 'bg-black text-white' 
                              : 'bg-yellow-100 text-gray-800 border border-yellow-200'
                          }`}>
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.content}</p>
                            <p className={`text-xs mt-2 ${
                              message.role === 'user' ? 'text-gray-400' : 'text-gray-500'
                            }`}>
                              {message.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                    
                    {/* Loading indicator */}
                    {isLoading && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex justify-start"
                      >
                        <div className="flex gap-2 items-center">
                          <div className="w-8 h-8 rounded-full bg-yellow-600 flex items-center justify-center">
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

                    {/* Suggested questions - show only when no messages yet */}
                    {messages.length <= 1 && !isLoading && (
                      <div className="space-y-2 pt-4">
                        <p className="text-xs text-gray-500 font-medium px-2">Pertanyaan yang sering ditanyakan:</p>
                        <div className="grid grid-cols-1 gap-2">
                          {suggestedQuestions.map((q, idx) => (
                            <Button
                              key={idx}
                              variant="outline"
                              size="sm"
                              onClick={() => askSuggestedQuestion(q)}
                              className="justify-start text-left h-auto py-2 px-3 border-yellow-300 hover:bg-yellow-50 hover:border-yellow-400 text-sm"
                            >
                              {q}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>
                </ScrollArea>
              </CardContent>

              {/* Input Area */}
              <div className="p-4 border-t border-gray-200 bg-white">
                <div className="flex gap-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Tanyakan tentang museum..."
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
                  Tekan Enter untuk mengirim • Shift+Enter untuk baris baru
                </p>
              </div>
            </>
          )}
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}