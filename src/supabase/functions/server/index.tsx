import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "apikey"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  }),
);

// Global error handler
app.onError((err, c) => {
  console.error('Global error handler:', err);
  return c.json({ 
    success: false, 
    error: err.message || 'Internal server error' 
  }, 500);
});

// Health check endpoint
app.get("/make-server-0c5ffbd5/health", (c) => {
  return c.json({ status: "ok" });
});

// ===== CATEGORIES ENDPOINTS =====
app.get("/make-server-0c5ffbd5/categories", async (c) => {
  try {
    const categories = await kv.get("museum:categories") || [];
    return c.json({ success: true, data: categories });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-0c5ffbd5/categories", async (c) => {
  try {
    const body = await c.req.json();
    const categories = await kv.get("museum:categories") || [];
    
    const newCategory = {
      ...body,
      id: categories.length > 0 ? Math.max(...categories.map(cat => cat.id)) + 1 : 1,
      created_at: new Date().toISOString().split('T')[0],
      status: 'active'
    };
    
    categories.push(newCategory);
    await kv.set("museum:categories", categories);
    
    return c.json({ success: true, data: newCategory });
  } catch (error) {
    console.error("Error creating category:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/categories/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const categories = await kv.get("museum:categories") || [];
    
    const index = categories.findIndex(cat => cat.id === id);
    if (index === -1) {
      return c.json({ success: false, error: "Category not found" }, 404);
    }
    
    categories[index] = { ...categories[index], ...body };
    await kv.set("museum:categories", categories);
    
    return c.json({ success: true, data: categories[index] });
  } catch (error) {
    console.error("Error updating category:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete("/make-server-0c5ffbd5/categories/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const categories = await kv.get("museum:categories") || [];
    const collections = await kv.get("museum:collections") || [];
    
    const filteredCategories = categories.filter(cat => cat.id !== id);
    const filteredCollections = collections.filter(col => col.kategori_id !== id);
    
    await kv.set("museum:categories", filteredCategories);
    await kv.set("museum:collections", filteredCollections);
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting category:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== COLLECTIONS ENDPOINTS =====
app.get("/make-server-0c5ffbd5/collections", async (c) => {
  try {
    const collections = await kv.get("museum:collections") || [];
    return c.json({ success: true, data: collections });
  } catch (error) {
    console.error("Error fetching collections:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-0c5ffbd5/collections", async (c) => {
  try {
    const body = await c.req.json();
    const collections = await kv.get("museum:collections") || [];
    
    const newCollection = {
      ...body,
      id: collections.length > 0 ? Math.max(...collections.map(col => col.id)) + 1 : 1,
      status: 'display'
    };
    
    collections.push(newCollection);
    await kv.set("museum:collections", collections);
    
    return c.json({ success: true, data: newCollection });
  } catch (error) {
    console.error("Error creating collection:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/collections/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const collections = await kv.get("museum:collections") || [];
    
    const index = collections.findIndex(col => col.id === id);
    if (index === -1) {
      return c.json({ success: false, error: "Collection not found" }, 404);
    }
    
    collections[index] = { ...collections[index], ...body };
    await kv.set("museum:collections", collections);
    
    return c.json({ success: true, data: collections[index] });
  } catch (error) {
    console.error("Error updating collection:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete("/make-server-0c5ffbd5/collections/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const collections = await kv.get("museum:collections") || [];
    const materials = await kv.get("museum:materials") || [];
    
    const filteredCollections = collections.filter(col => col.id !== id);
    const filteredMaterials = materials.filter(mat => mat.collection_id !== id);
    
    await kv.set("museum:collections", filteredCollections);
    await kv.set("museum:materials", filteredMaterials);
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting collection:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== MATERIALS ENDPOINTS =====
app.get("/make-server-0c5ffbd5/materials", async (c) => {
  try {
    const materials = await kv.get("museum:materials") || [];
    return c.json({ success: true, data: materials });
  } catch (error) {
    console.error("Error fetching materials:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-0c5ffbd5/materials", async (c) => {
  try {
    const body = await c.req.json();
    const materials = await kv.get("museum:materials") || [];
    
    const newMaterial = {
      ...body,
      id: materials.length > 0 ? Math.max(...materials.map(mat => mat.id)) + 1 : 1,
      status: 'published'
    };
    
    materials.push(newMaterial);
    await kv.set("museum:materials", materials);
    
    return c.json({ success: true, data: newMaterial });
  } catch (error) {
    console.error("Error creating material:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/materials/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const materials = await kv.get("museum:materials") || [];
    
    const index = materials.findIndex(mat => mat.id === id);
    if (index === -1) {
      return c.json({ success: false, error: "Material not found" }, 404);
    }
    
    materials[index] = { ...materials[index], ...body };
    await kv.set("museum:materials", materials);
    
    return c.json({ success: true, data: materials[index] });
  } catch (error) {
    console.error("Error updating material:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete("/make-server-0c5ffbd5/materials/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const materials = await kv.get("museum:materials") || [];
    
    const filteredMaterials = materials.filter(mat => mat.id !== id);
    await kv.set("museum:materials", filteredMaterials);
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting material:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== NOTIFICATIONS ENDPOINTS =====
app.get("/make-server-0c5ffbd5/notifications", async (c) => {
  try {
    const notifications = await kv.get("museum:notifications") || [];
    return c.json({ success: true, data: notifications });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-0c5ffbd5/notifications", async (c) => {
  try {
    const body = await c.req.json();
    const notifications = await kv.get("museum:notifications") || [];
    
    const newNotification = {
      ...body,
      id: notifications.length > 0 ? Math.max(...notifications.map(n => n.id)) + 1 : 1,
      created_at: new Date().toISOString(),
      is_read: false
    };
    
    notifications.unshift(newNotification); // Add to beginning
    await kv.set("museum:notifications", notifications);
    
    return c.json({ success: true, data: newNotification });
  } catch (error) {
    console.error("Error creating notification:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/notifications/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const notifications = await kv.get("museum:notifications") || [];
    
    const index = notifications.findIndex(n => n.id === id);
    if (index === -1) {
      return c.json({ success: false, error: "Notification not found" }, 404);
    }
    
    notifications[index] = { ...notifications[index], ...body };
    await kv.set("museum:notifications", notifications);
    
    return c.json({ success: true, data: notifications[index] });
  } catch (error) {
    console.error("Error updating notification:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/notifications/mark-all-read", async (c) => {
  try {
    const notifications = await kv.get("museum:notifications") || [];
    const updatedNotifications = notifications.map(n => ({ ...n, is_read: true }));
    await kv.set("museum:notifications", updatedNotifications);
    
    return c.json({ success: true, data: updatedNotifications });
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete("/make-server-0c5ffbd5/notifications/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const notifications = await kv.get("museum:notifications") || [];
    
    const filteredNotifications = notifications.filter(n => n.id !== id);
    await kv.set("museum:notifications", filteredNotifications);
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting notification:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== COMMENTS ENDPOINTS =====
app.get("/make-server-0c5ffbd5/comments", async (c) => {
  try {
    const comments = await kv.get("museum:comments") || [];
    return c.json({ success: true, data: comments });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-0c5ffbd5/comments", async (c) => {
  try {
    const body = await c.req.json();
    const comments = await kv.get("museum:comments") || [];
    
    const newComment = {
      ...body,
      id: comments.length > 0 ? Math.max(...comments.map(c => c.id)) + 1 : 1,
      created_at: new Date().toISOString(),
      status: 'pending'
    };
    
    comments.push(newComment);
    await kv.set("museum:comments", comments);
    
    return c.json({ success: true, data: newComment });
  } catch (error) {
    console.error("Error creating comment:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/comments/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const comments = await kv.get("museum:comments") || [];
    
    const index = comments.findIndex(comment => comment.id === id);
    if (index === -1) {
      return c.json({ success: false, error: "Comment not found" }, 404);
    }
    
    comments[index] = { ...comments[index], ...body };
    await kv.set("museum:comments", comments);
    
    return c.json({ success: true, data: comments[index] });
  } catch (error) {
    console.error("Error updating comment:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete("/make-server-0c5ffbd5/comments/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const comments = await kv.get("museum:comments") || [];
    
    const filteredComments = comments.filter(comment => comment.id !== id);
    await kv.set("museum:comments", filteredComments);
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting comment:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== MUSEUM INFO ENDPOINTS =====
app.get("/make-server-0c5ffbd5/museum-info", async (c) => {
  try {
    const info = await kv.get("museum:info") || {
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
    return c.json({ success: true, data: info });
  } catch (error) {
    console.error("Error fetching museum info:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/museum-info", async (c) => {
  try {
    const body = await c.req.json();
    await kv.set("museum:info", body);
    return c.json({ success: true, data: body });
  } catch (error) {
    console.error("Error updating museum info:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== VISITORS ENDPOINTS =====
app.get("/make-server-0c5ffbd5/visitors", async (c) => {
  try {
    const visitors = await kv.get("museum:visitors") || [];
    return c.json({ success: true, data: visitors });
  } catch (error) {
    console.error("Error fetching visitors:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-0c5ffbd5/visitors", async (c) => {
  try {
    const body = await c.req.json();
    const visitors = await kv.get("museum:visitors") || [];
    
    console.log("=== NEW VISITOR REGISTRATION REQUEST ===");
    console.log("Request body:", JSON.stringify(body, null, 2));
    console.log("Current visitors count:", visitors.length);
    
    // Check for duplicate: same name (case-insensitive) on the same date
    const normalizedName = body.name.toLowerCase().trim();
    const visitDate = body.visit_date;
    
    console.log("Checking for duplicate:");
    console.log("  Normalized name:", normalizedName);
    console.log("  Visit date:", visitDate);
    console.log("  Existing visitors:", visitors.map(v => ({
      name: v.name,
      normalizedName: v.name.toLowerCase().trim(),
      visitDate: v.visit_date,
      match: v.name.toLowerCase().trim() === normalizedName && v.visit_date === visitDate
    })));
    
    const existingVisitor = visitors.find(v => {
      const existingName = v.name.toLowerCase().trim();
      const existingDate = v.visit_date;
      const nameMatch = existingName === normalizedName;
      const dateMatch = existingDate === visitDate;
      
      console.log(`  Comparing with visitor ID ${v.id}:`);
      console.log(`    Existing name: "${v.name}" -> normalized: "${existingName}"`);
      console.log(`    New name: "${body.name}" -> normalized: "${normalizedName}"`);
      console.log(`    Name match: ${nameMatch}`);
      console.log(`    Existing date: ${existingDate}, New date: ${visitDate}`);
      console.log(`    Date match: ${dateMatch}`);
      console.log(`    Overall match: ${nameMatch && dateMatch}`);
      
      return nameMatch && dateMatch;
    });
    
    if (existingVisitor) {
      console.log("=== DUPLICATE DETECTED - REJECTING ===");
      console.log("Existing visitor:", JSON.stringify(existingVisitor, null, 2));
      
      // Return the existing visitor data instead of creating a new one
      const existingResponseData = {
        id: existingVisitor.id,
        name: existingVisitor.name,
        domicile: existingVisitor.domicile,
        numberOfPeople: existingVisitor.number_of_people,
        visitDate: existingVisitor.visit_date,
        visitTime: existingVisitor.visit_time,
        timestamp: existingVisitor.timestamp,
      };
      
      return c.json({ 
        success: false, 
        error: "DUPLICATE_VISITOR",
        message: `Pengunjung dengan nama "${existingVisitor.name}" sudah terdaftar hari ini pada pukul ${existingVisitor.visit_time.substring(0, 5)} WITA`,
        data: existingResponseData
      }, 409); // 409 Conflict
    }
    
    console.log("=== NO DUPLICATE - CREATING NEW VISITOR ===");
    
    const newVisitor = {
      ...body,
      id: visitors.length > 0 ? Math.max(...visitors.map(v => v.id)) + 1 : 1,
      timestamp: new Date().toISOString(),
    };
    
    console.log("New visitor data:", newVisitor);
    
    visitors.push(newVisitor);
    await kv.set("museum:visitors", visitors);
    
    console.log("=== VISITOR SAVED SUCCESSFULLY ===");
    console.log("Total visitors now:", visitors.length);
    
    // Transform to camelCase for frontend
    const responseData = {
      id: newVisitor.id,
      name: newVisitor.name,
      domicile: newVisitor.domicile,
      numberOfPeople: newVisitor.number_of_people,
      visitDate: newVisitor.visit_date,
      visitTime: newVisitor.visit_time,
      timestamp: newVisitor.timestamp,
    };
    
    return c.json({ success: true, data: responseData });
  } catch (error) {
    console.error("=== ERROR CREATING VISITOR ===", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== KNOWLEDGE BASE ENDPOINTS =====
app.get("/make-server-0c5ffbd5/knowledge-base", async (c) => {
  try {
    const knowledgeBase = await kv.get("museum:knowledge-base") || [];
    return c.json({ success: true, data: knowledgeBase });
  } catch (error) {
    console.error("Error fetching knowledge base:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.post("/make-server-0c5ffbd5/knowledge-base", async (c) => {
  try {
    const body = await c.req.json();
    const knowledgeBase = await kv.get("museum:knowledge-base") || [];
    
    const newKB = {
      ...body,
      id: knowledgeBase.length > 0 ? Math.max(...knowledgeBase.map(kb => kb.id)) + 1 : 1,
      created_at: new Date().toISOString(),
      usage_count: 0,
      is_active: body.is_active !== undefined ? body.is_active : true
    };
    
    knowledgeBase.push(newKB);
    await kv.set("museum:knowledge-base", knowledgeBase);
    
    return c.json({ success: true, data: newKB });
  } catch (error) {
    console.error("Error creating knowledge base entry:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-0c5ffbd5/knowledge-base/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const body = await c.req.json();
    const knowledgeBase = await kv.get("museum:knowledge-base") || [];
    
    const index = knowledgeBase.findIndex(kb => kb.id === id);
    if (index === -1) {
      return c.json({ success: false, error: "Knowledge base entry not found" }, 404);
    }
    
    knowledgeBase[index] = { 
      ...knowledgeBase[index], 
      ...body,
      updated_at: new Date().toISOString()
    };
    await kv.set("museum:knowledge-base", knowledgeBase);
    
    return c.json({ success: true, data: knowledgeBase[index] });
  } catch (error) {
    console.error("Error updating knowledge base entry:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete("/make-server-0c5ffbd5/knowledge-base/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const knowledgeBase = await kv.get("museum:knowledge-base") || [];
    
    const filteredKB = knowledgeBase.filter(kb => kb.id !== id);
    await kv.set("museum:knowledge-base", filteredKB);
    
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting knowledge base entry:", error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== AI CHAT ENDPOINT =====
app.post("/make-server-0c5ffbd5/ai-chat", async (c) => {
  try {
    const body = await c.req.json();
    const { messages, context, intent, visitorProfile } = body;

    console.log('=== INTELLIGENT AI CHAT REQUEST ===');
    console.log('Messages count:', messages?.length);
    console.log('Context length:', context?.length);
    console.log('Intent:', intent);
    console.log('Visitor Profile:', visitorProfile ? 'Present' : 'None');
    
    // Validate messages
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return c.json({ 
        success: false, 
        error: 'INVALID_REQUEST',
        message: 'Messages array is required and must not be empty' 
      }, 400);
    }
    
    // Try to get Groq API key from multiple sources
    let groqApiKey = Deno.env.get('VITE_GROQ_API_KEY');
    
    // If not in env, try to get from KV store
    if (!groqApiKey) {
      console.log('API key not in env, checking KV store...');
      groqApiKey = await kv.get('config:groq_api_key');
    }
    
    console.log('API Key exists:', !!groqApiKey);
    console.log('API Key length:', groqApiKey?.length || 0);
    console.log('API Key prefix:', groqApiKey?.substring(0, 10) || 'N/A');
    
    if (!groqApiKey) {
      console.error('VITE_GROQ_API_KEY not found in environment or KV store');
      console.error('Available env vars:', Object.keys(Deno.env.toObject()));
      return c.json({ 
        success: false, 
        error: 'API_KEY_NOT_CONFIGURED',
        message: 'AI API key belum dikonfigurasi. Silakan hubungi administrator.' 
      }, 500);
    }

    // Adjust temperature based on intent for better responses
    let temperature = 0.7;
    let maxTokens = 1024;
    
    if (intent === 'recommendation') {
      temperature = 0.8; // More creative for recommendations
      maxTokens = 1200;
    } else if (intent === 'schedule' || intent === 'location') {
      temperature = 0.3; // More factual
      maxTokens = 800;
    } else if (intent === 'tour') {
      temperature = 0.7;
      maxTokens = 1500; // Longer for tour guides
    }

    console.log('Calling Groq API with intelligent parameters...');
    console.log('Request body preview:', JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messagesCount: messages.length,
      firstMessageRole: messages[0]?.role,
      temperature: temperature,
      max_tokens: maxTokens,
      intent: intent
    }));
    
    // Create AbortController for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
    
    try {
      // Call Groq API with updated model and intelligent parameters
      const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqApiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: messages,
          temperature: temperature,
          max_tokens: maxTokens,
          top_p: 1,
          stream: false
        }),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      console.log('Groq API response status:', groqResponse.status);

      if (!groqResponse.ok) {
        const errorText = await groqResponse.text();
        console.error('Groq API error:', groqResponse.status, errorText);
        
        // Parse error if it's JSON
        let errorDetails = errorText;
        try {
          const errorJson = JSON.parse(errorText);
          errorDetails = JSON.stringify(errorJson, null, 2);
          console.error('Groq API error details:', errorJson);
        } catch (e) {
          console.error('Error text is not JSON:', errorText.substring(0, 500));
        }
        
        return c.json({ 
          success: false, 
          error: `GROQ_API_ERROR_${groqResponse.status}`,
          message: `Error dari AI service: ${groqResponse.status}`,
          details: errorDetails
        }, groqResponse.status);
      }

      const data = await groqResponse.json();
      console.log('Groq API response received successfully');
      console.log('Response structure:', {
        hasChoices: !!data.choices,
        choicesLength: data.choices?.length,
        hasMessage: !!data.choices?.[0]?.message,
        hasContent: !!data.choices?.[0]?.message?.content
      });

      // Log conversation for analytics (optional - can be used for learning)
      try {
        const conversationLog = {
          timestamp: new Date().toISOString(),
          intent: intent,
          visitorEngagement: visitorProfile?.engagementLevel || 0,
          responseLength: data.choices[0]?.message?.content?.length || 0,
          model: data.model,
          tokens: data.usage?.total_tokens || 0
        };

        // Store recent conversations for analytics
        const recentConversations = await kv.get('analytics:recent_conversations') || [];
        recentConversations.push(conversationLog);
        
        // Keep only last 100 conversations
        if (recentConversations.length > 100) {
          recentConversations.shift();
        }
        
        await kv.set('analytics:recent_conversations', recentConversations);
      } catch (analyticsError) {
        console.error('Error logging conversation analytics:', analyticsError);
        // Don't fail the request if analytics fails
      }

      return c.json({ 
        success: true, 
        data: {
          content: data.choices[0]?.message?.content || 'Maaf, tidak ada respons dari AI.',
          model: data.model,
          usage: data.usage,
          intent: intent,
          intelligentMetadata: {
            temperature: temperature,
            maxTokens: maxTokens,
            optimizedFor: intent
          }
        }
      });
      
    } catch (fetchError) {
      clearTimeout(timeoutId);
      
      if (fetchError.name === 'AbortError') {
        console.error('Groq API request timeout after 30 seconds');
        return c.json({ 
          success: false, 
          error: 'REQUEST_TIMEOUT',
          message: 'Request timeout - AI service membutuhkan waktu terlalu lama. Silakan coba lagi.' 
        }, 504);
      }
      
      throw fetchError; // Re-throw untuk di-catch oleh outer try-catch
    }

  } catch (error) {
    console.error('Error in AI chat endpoint:', error);
    console.error('Error name:', error.name);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    
    return c.json({ 
      success: false, 
      error: error.name || 'INTERNAL_ERROR',
      message: error.message || 'Terjadi kesalahan saat menghubungi AI service.',
      stack: error.stack
    }, 500);
  }
});

// ===== INTELLIGENT ANALYTICS ENDPOINTS =====

// Get conversation analytics
app.get("/make-server-0c5ffbd5/analytics/conversations", async (c) => {
  try {
    const conversations = await kv.get('analytics:recent_conversations') || [];
    
    // Calculate analytics
    const totalConversations = conversations.length;
    const avgEngagement = conversations.reduce((sum, conv) => sum + (conv.visitorEngagement || 0), 0) / totalConversations || 0;
    const totalTokens = conversations.reduce((sum, conv) => sum + (conv.tokens || 0), 0);
    
    // Intent distribution
    const intentCounts = {};
    conversations.forEach(conv => {
      if (conv.intent) {
        intentCounts[conv.intent] = (intentCounts[conv.intent] || 0) + 1;
      }
    });
    
    const topIntents = Object.entries(intentCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([intent, count]) => ({ intent, count }));
    
    return c.json({
      success: true,
      data: {
        totalConversations,
        avgEngagement: Math.round(avgEngagement),
        totalTokens,
        topIntents,
        recentActivity: conversations.slice(-10)
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Log visitor interaction
app.post("/make-server-0c5ffbd5/analytics/log-interaction", async (c) => {
  try {
    const body = await c.req.json();
    const { visitorId, action, metadata } = body;
    
    const interactions = await kv.get('analytics:visitor_interactions') || [];
    interactions.push({
      visitorId,
      action,
      metadata,
      timestamp: new Date().toISOString()
    });
    
    // Keep last 500 interactions
    if (interactions.length > 500) {
      interactions.shift();
    }
    
    await kv.set('analytics:visitor_interactions', interactions);
    
    return c.json({ success: true });
  } catch (error) {
    console.error('Error logging interaction:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Get popular questions
app.get("/make-server-0c5ffbd5/analytics/popular-questions", async (c) => {
  try {
    const conversations = await kv.get('analytics:recent_conversations') || [];
    
    // This is a simplified version - in production you'd want to extract actual questions
    const intentFrequency = {};
    conversations.forEach(conv => {
      if (conv.intent) {
        intentFrequency[conv.intent] = (intentFrequency[conv.intent] || 0) + 1;
      }
    });
    
    const popularQuestions = Object.entries(intentFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([intent, count]) => ({ intent, count }));
    
    return c.json({
      success: true,
      data: popularQuestions
    });
  } catch (error) {
    console.error('Error fetching popular questions:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ===== API KEY MANAGEMENT ENDPOINTS =====
app.post("/make-server-0c5ffbd5/set-api-key", async (c) => {
  try {
    const body = await c.req.json();
    const { apiKey } = body;
    
    if (!apiKey || !apiKey.startsWith('gsk_')) {
      return c.json({ 
        success: false, 
        error: 'Invalid API key format' 
      }, 400);
    }
    
    // Store in KV
    await kv.set('config:groq_api_key', apiKey);
    console.log('API key saved to KV store');
    
    return c.json({ 
      success: true, 
      message: 'API key berhasil disimpan' 
    });
  } catch (error) {
    console.error('Error saving API key:', error);
    return c.json({ 
      success: false, 
      error: error.message 
    }, 500);
  }
});

app.get("/make-server-0c5ffbd5/check-api-key", async (c) => {
  try {
    let apiKey = Deno.env.get('VITE_GROQ_API_KEY');
    
    if (!apiKey) {
      apiKey = await kv.get('config:groq_api_key');
    }
    
    return c.json({ 
      success: true, 
      hasApiKey: !!apiKey,
      source: apiKey ? (Deno.env.get('VITE_GROQ_API_KEY') ? 'env' : 'kv') : 'none'
    });
  } catch (error) {
    return c.json({ 
      success: false, 
      error: error.message 
    }, 500);
  }
});

// Log all registered routes for debugging
console.log('Server starting...');
console.log('Registered routes:');

// Initialize default knowledge base data if not exists
async function initializeDefaultData() {
  try {
    const existingKB = await kv.get("museum:knowledge-base");
    if (!existingKB || existingKB.length === 0) {
      console.log('Initializing default knowledge base data...');
      const defaultKnowledgeBase = [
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
        }
      ];
      await kv.set("museum:knowledge-base", defaultKnowledgeBase);
      console.log('Default knowledge base initialized successfully');
    } else {
      console.log(`Knowledge base already exists with ${existingKB.length} entries`);
    }
    
    // Initialize API key if provided via environment
    const envApiKey = Deno.env.get('VITE_GROQ_API_KEY');
    if (envApiKey) {
      const existingApiKey = await kv.get('config:groq_api_key');
      if (!existingApiKey) {
        console.log('Initializing API key from environment...');
        await kv.set('config:groq_api_key', envApiKey);
        console.log('API key initialized successfully');
      } else {
        console.log('API key already exists in KV store');
      }
    }
  } catch (error) {
    console.error('Error initializing default data:', error);
  }
}

// Initialize data on server start
initializeDefaultData();

// 404 handler - must be last
app.notFound((c) => {
  console.log('404 Not Found:', c.req.method, c.req.url, 'Path:', c.req.path);
  return c.json({ 
    success: false, 
    error: 'Endpoint not found',
    message: `Path ${c.req.path} not found. Available endpoints: /make-server-e82b37aa/*`,
    method: c.req.method,
    path: c.req.path,
    url: c.req.url
  }, 404);
});

Deno.serve(app.fetch);