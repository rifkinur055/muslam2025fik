# 🚀 Lean Intelligent Assistant - Quick Start Guide

## 📖 Overview

**Lean Intelligent Assistant** adalah versi lightweight dan optimized dari AI Assistant untuk Museum Lambung Mangkurat. Fokus pada **performance**, **simplicity**, dan **core functionality**.

---

## ✨ Key Features

### 1️⃣ Smart Chat Interface
- ✅ Real-time AI-powered responses
- ✅ Context-aware conversations
- ✅ Museum data integration
- ✅ Smooth animations

### 2️⃣ Intent Recognition (7 Types)
| Intent | Triggers | Example |
|--------|----------|---------|
| **schedule** | jam, buka, tutup, operasional | "Jam buka museum apa?" |
| **location** | dimana, lokasi, alamat, maps | "Dimana lokasi museum?" |
| **ticket** | tiket, harga, bayar | "Berapa harga tiket?" |
| **collection** | koleksi, artifact, pameran | "Koleksi apa saja yang ada?" |
| **recommendation** | rekomen, saran, sebaiknya | "Koleksi apa yang menarik?" |
| **tour** | tur, panduan, guide | "Bisa bantu tour museum?" |
| **general** | Others | "Apa itu Museum Lambung Mangkurat?" |

### 3️⃣ Quick Suggestions
- 🕐 "Jam operasional?"
- 🎫 "Harga tiket?"
- 🏛️ "Koleksi apa saja?"
- 📍 "Lokasinya dimana?"

### 4️⃣ Visitor Profiling
- Questions asked counter
- Interest tracking (based on intents)
- Visit duration timer

### 5️⃣ Self-Managing Interface
- Auto open/close
- Minimize/maximize
- Floating button with pulse animation
- Mobile responsive

---

## 🛠️ Implementation

### Installation (Already Done ✅)

File created: `/components/LeanIntelligentAssistant.tsx`

### Usage in App.tsx

```typescript
import { LeanIntelligentAssistant } from './components/LeanIntelligentAssistant';

function App() {
  return (
    <div>
      {/* Your other components */}
      
      {/* Lean Assistant - Self-managing, no props needed! */}
      <LeanIntelligentAssistant />
    </div>
  );
}
```

**That's it!** No state management, no props, no configuration needed.

---

## 🎨 UI Components

### Floating Button (Closed State)
```
┌─────────────┐
│   🤖 Bot    │ ← Pulsating green dot (online indicator)
│   Icon      │
└─────────────┘
  Gradient     
  Yellow/Gold  
```

### Minimized State
```
┌──────────────────────────────────┐
│ 🤖 Asisten Museum  🟢 Online     │
│    5 pertanyaan             ▢  ✕ │
└──────────────────────────────────┘
```

### Full Interface
```
┌────────────────────────────────────────┐
│ 🤖 Asisten Museum ✨  🟢 Online       │
│    5 pertanyaan                 ▬  ✕  │
├────────────────────────────────────────┤
│                                        │
│  🤖 Selamat datang! Saya siap...      │
│     10:30                              │
│                                        │
│                  Jam buka apa? 🙋‍♂️    │
│                           10:31        │
│                                        │
│  🤖 Museum buka Senin-Jumat...        │
│     10:31 • schedule                   │
│                                        │
│  💡 Pertanyaan cepat:                 │
│  ┌──────────┬──────────┐              │
│  │🕐 Jam... │🎫 Harga..│              │
│  ├──────────┼──────────┤              │
│  │🏛️ Koleksi│📍 Lokasi │              │
│  └──────────┴──────────┘              │
│                                        │
├────────────────────────────────────────┤
│ [  Tanyakan sesuatu...         ] [🚀] │
│   Powered by AI • 15 menit kunjungan  │
└────────────────────────────────────────┘
```

---

## 🔧 Technical Details

### Dependencies
```json
{
  "react": "^18.x",
  "motion/react": "latest",
  "lucide-react": "latest",
  "sonner@2.0.3": "toast notifications",
  "@/components/ui/*": "shadcn components"
}
```

### State Management
```typescript
// Internal state (self-managed)
- isOpen: boolean
- isMinimized: boolean  
- messages: Message[]
- input: string
- isLoading: boolean
- visitorProfile: VisitorProfile
```

### API Integration
```typescript
// Endpoint
POST https://${projectId}.supabase.co/functions/v1/make-server-0c5ffbd5/ai-chat

// Headers
{
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`
}

// Body
{
  messages: [...],        // Conversation history
  context: "...",         // Museum data
  intent: "schedule",     // Detected intent
  visitorProfile: {...}   // Visitor stats
}
```

---

## 🎯 Context Building

The assistant automatically builds rich context from:

1. **Museum Info**
   - Name, tagline, description
   - Operating hours
   - Ticket pricing (FREE!)
   - Location & contact
   - Facilities

2. **Categories Data**
   - All room categories
   - Collection counts per category

3. **Collections Data**
   - Top 5 featured collections
   - Names, years, descriptions

### Example Context (Auto-generated)
```
Museum Lambung Mangkurat adalah museum provinsi Kalimantan Selatan.

INFORMASI PENTING:
- Jam Buka: Senin-Jumat, 08.00-16.00 WITA
- Tiket Masuk: GRATIS
- Lokasi: Jl. Ahmad Yani Km. 35.5, Banjarbaru

KOLEKSI MUSEUM:
Museum memiliki 5 ruang pameran dengan 25 koleksi utama:
- Ruang Induk Atas: 8 koleksi
- Ruang Induk Bawah: 6 koleksi
...
```

---

## 💬 AI Prompt Engineering

### System Prompt Template
```
Anda adalah asisten virtual Museum Lambung Mangkurat yang ramah dan berpengetahuan luas.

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

KARAKTER: Profesional namun hangat, seperti pemandu museum yang berpengalaman.
```

### Intent-Based Temperature
```typescript
// More factual for schedule/location
if (intent === 'schedule' || intent === 'location') {
  temperature = 0.3
  maxTokens = 800
}

// More creative for recommendations
if (intent === 'recommendation') {
  temperature = 0.8
  maxTokens = 1200
}

// Longer responses for tours
if (intent === 'tour') {
  temperature = 0.7
  maxTokens = 1500
}
```

---

## 🎨 Customization

### Color Scheme
```typescript
// Primary: Yellow/Gold (Museum theme)
bg-gradient-to-br from-yellow-500 to-yellow-600

// User messages
bg-yellow-500 text-black

// Assistant messages  
bg-gray-100 text-gray-900

// Online indicator
bg-green-400
```

### Animations
```typescript
// Floating button pulse
animate={{ scale: [1, 1.2, 1] }}
transition={{ repeat: Infinity, duration: 2 }}

// Message entrance
initial={{ opacity: 0, y: 10 }}
animate={{ opacity: 1, y: 0 }}

// Component entrance
initial={{ scale: 0.8, opacity: 0, y: 20 }}
animate={{ scale: 1, opacity: 1, y: 0 }}
```

---

## 📱 Responsive Design

### Desktop (> 768px)
- Width: 420px
- Height: 600px
- Position: Fixed bottom-right
- Margin: 24px

### Mobile (< 768px)
- Width: 95vw
- Height: 85vh
- Position: Fixed bottom-right
- Margin: 12px

---

## 🐛 Error Handling

### Scenarios Covered:

1. **API Timeout** (30 seconds)
```typescript
const controller = new AbortController();
const timeoutId = setTimeout(() => controller.abort(), 30000);
```

2. **Network Error**
```typescript
catch (error) {
  toast.error('Terjadi kesalahan. Silakan coba lagi.');
  // Fallback message provided
}
```

3. **Invalid Response**
```typescript
if (!data.success) {
  throw new Error(data.message || 'Gagal mendapatkan respons');
}
```

4. **Empty Input**
```typescript
if (!input.trim() || isLoading) return;
```

---

## 🧪 Testing Guide

### Manual Testing Checklist:

#### Basic Functionality
- [ ] Click floating button → opens chat
- [ ] Click X button → closes chat  
- [ ] Click minimize → minimizes to header
- [ ] Click maximize → restores full view
- [ ] Type message → sends on Enter key
- [ ] Click send button → sends message
- [ ] Receive AI response → displays correctly

#### Intent Detection
- [ ] Ask "Jam buka?" → detects `schedule`
- [ ] Ask "Dimana lokasinya?" → detects `location`
- [ ] Ask "Berapa tiket?" → detects `ticket`
- [ ] Ask "Koleksi apa saja?" → detects `collection`
- [ ] Ask "Rekomendasikan koleksi" → detects `recommendation`
- [ ] Ask "Bisa tur?" → detects `tour`
- [ ] Ask general question → detects `general`

#### Quick Suggestions
- [ ] Click "🕐 Jam operasional?" → auto-fills & sends
- [ ] Click "🎫 Harga tiket?" → auto-fills & sends
- [ ] Click "🏛️ Koleksi apa saja?" → auto-fills & sends
- [ ] Click "📍 Lokasinya dimana?" → auto-fills & sends

#### Visitor Profiling
- [ ] Questions counter increments
- [ ] Visit duration updates every minute
- [ ] Interests array populates with intents

#### Edge Cases
- [ ] Empty message → button disabled
- [ ] While loading → can't send new message
- [ ] Long response → scrolls to bottom
- [ ] Multiple quick clicks → handles gracefully
- [ ] Rapid typing → no lag

---

## 📊 Performance Benchmarks

### Target Metrics:
- **First Paint**: < 100ms
- **Time to Interactive**: < 500ms
- **Message Send**: < 50ms (excluding API)
- **API Response**: 1-3 seconds (Groq dependent)
- **Memory Usage**: < 10MB
- **FPS**: 60fps constant

### Monitoring:
```typescript
// Built-in performance tracking
console.log('Visit duration:', visitorProfile.visitDuration, 'minutes');
console.log('Questions asked:', visitorProfile.questionsAsked);
console.log('Interests:', visitorProfile.interests);
```

---

## 🔐 Security

### API Key Protection
```typescript
// ✅ Good - Key stored in backend
Authorization: Bearer ${publicAnonKey}

// ❌ Bad - Never expose Groq API key
// const groqKey = '[REDACTED_GROQ_KEY]' // NO!
```

### Input Sanitization
```typescript
// Trim whitespace
const userMessage = {
  content: input.trim()
}
```

---

## 🚀 Deployment Checklist

- [x] Component created (`/components/LeanIntelligentAssistant.tsx`)
- [x] Imported in App.tsx
- [x] Backend endpoint ready (`/ai-chat`)
- [x] API key configured (VITE_GROQ_API_KEY)
- [x] Museum data context available
- [x] Error handling implemented
- [x] Mobile responsive
- [x] Animations optimized
- [x] Toast notifications configured

---

## 💡 Best Practices

### DO ✅
- Keep messages concise (AI responses 3-4 paragraphs max)
- Use emojis for visual appeal
- Provide quick suggestions for common questions
- Auto-scroll to latest message
- Show loading state during API calls
- Handle errors gracefully with fallback messages

### DON'T ❌
- Don't expose API keys in frontend
- Don't send excessive context (keep it relevant)
- Don't block UI during loading
- Don't ignore error states
- Don't forget mobile users
- Don't make assumptions about visitor intent

---

## 🎓 Usage Examples

### Example Conversation 1: Schedule
```
User: Jam buka museum apa?
Intent: schedule