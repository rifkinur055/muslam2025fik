import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

export function DatabaseSchema() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Database Schema</CardTitle>
          <CardDescription>
            Struktur lengkap basis data untuk sistem panduan edukasi digital Museum Lambung Mangkurat
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="tables" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="tables">Struktur Tabel</TabsTrigger>
              <TabsTrigger value="sql">SQL Schema</TabsTrigger>
              <TabsTrigger value="constraints">Constraints</TabsTrigger>
            </TabsList>
            
            <TabsContent value="tables" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Visitors Table */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">Table</Badge>
                      visitors
                    </CardTitle>
                    <CardDescription>Tabel data pengunjung museum</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-blue-50 rounded border-l-4 border-blue-500">
                        <span className="font-mono text-sm">visitor_id</span>
                        <Badge variant="secondary">INT PK AI</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">nama</span>
                        <Badge variant="outline">VARCHAR(100)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">email</span>
                        <Badge variant="outline">VARCHAR(150)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">no_telepon</span>
                        <Badge variant="outline">VARCHAR(20)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">tanggal_registrasi</span>
                        <Badge variant="outline">DATETIME</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">status_aktif</span>
                        <Badge variant="outline">BOOLEAN</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Categories Table */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">Table</Badge>
                      categories
                    </CardTitle>
                    <CardDescription>Tabel kategori koleksi museum</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-blue-50 rounded border-l-4 border-blue-500">
                        <span className="font-mono text-sm">kategori_id</span>
                        <Badge variant="secondary">INT PK AI</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">nama_kategori</span>
                        <Badge variant="outline">VARCHAR(100)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">deskripsi_kategori</span>
                        <Badge variant="outline">TEXT</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">gambar_kategori</span>
                        <Badge variant="outline">VARCHAR(255)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">created_at</span>
                        <Badge variant="outline">TIMESTAMP</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Collections Table */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">Table</Badge>
                      collections
                    </CardTitle>
                    <CardDescription>Tabel koleksi dan artefak museum</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-blue-50 rounded border-l-4 border-blue-500">
                        <span className="font-mono text-sm">collection_id</span>
                        <Badge variant="secondary">INT PK AI</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-green-50 rounded border-l-4 border-green-500">
                        <span className="font-mono text-sm">kategori_id</span>
                        <Badge variant="secondary">INT FK</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">nama_koleksi</span>
                        <Badge variant="outline">VARCHAR(200)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">deskripsi</span>
                        <Badge variant="outline">TEXT</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">tahun_koleksi</span>
                        <Badge variant="outline">INT</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">gambar_utama</span>
                        <Badge variant="outline">VARCHAR(255)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">lokasi_display</span>
                        <Badge variant="outline">VARCHAR(100)</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Educational Materials Table */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">Table</Badge>
                      educational_materials
                    </CardTitle>
                    <CardDescription>Tabel materi edukasi digital</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-blue-50 rounded border-l-4 border-blue-500">
                        <span className="font-mono text-sm">material_id</span>
                        <Badge variant="secondary">INT PK AI</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-green-50 rounded border-l-4 border-green-500">
                        <span className="font-mono text-sm">collection_id</span>
                        <Badge variant="secondary">INT FK</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">judul</span>
                        <Badge variant="outline">VARCHAR(200)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">konten</span>
                        <Badge variant="outline">LONGTEXT</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">tipe_media</span>
                        <Badge variant="outline">ENUM</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">url_media</span>
                        <Badge variant="outline">VARCHAR(255)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">durasi_estimasi</span>
                        <Badge variant="outline">INT</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Learning Progress Table */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">Table</Badge>
                      learning_progress
                    </CardTitle>
                    <CardDescription>Tabel progress pembelajaran pengunjung</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-blue-50 rounded border-l-4 border-blue-500">
                        <span className="font-mono text-sm">progress_id</span>
                        <Badge variant="secondary">INT PK AI</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-green-50 rounded border-l-4 border-green-500">
                        <span className="font-mono text-sm">visitor_id</span>
                        <Badge variant="secondary">INT FK</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-green-50 rounded border-l-4 border-green-500">
                        <span className="font-mono text-sm">material_id</span>
                        <Badge variant="secondary">INT FK</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">waktu_mulai</span>
                        <Badge variant="outline">DATETIME</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">waktu_selesai</span>
                        <Badge variant="outline">DATETIME</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">status_selesai</span>
                        <Badge variant="outline">BOOLEAN</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">persentase_selesai</span>
                        <Badge variant="outline">DECIMAL(5,2)</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Quizzes Table */}
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">Table</Badge>
                      quizzes
                    </CardTitle>
                    <CardDescription>Tabel kuis dan evaluasi pembelajaran</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center p-2 bg-blue-50 rounded border-l-4 border-blue-500">
                        <span className="font-mono text-sm">quiz_id</span>
                        <Badge variant="secondary">INT PK AI</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-green-50 rounded border-l-4 border-green-500">
                        <span className="font-mono text-sm">material_id</span>
                        <Badge variant="secondary">INT FK</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">pertanyaan</span>
                        <Badge variant="outline">TEXT</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">pilihan_a</span>
                        <Badge variant="outline">VARCHAR(200)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">pilihan_b</span>
                        <Badge variant="outline">VARCHAR(200)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">pilihan_c</span>
                        <Badge variant="outline">VARCHAR(200)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">jawaban_benar</span>
                        <Badge variant="outline">CHAR(1)</Badge>
                      </div>
                      <div className="flex justify-between items-center p-2 bg-slate-50 rounded">
                        <span className="font-mono text-sm">tingkat_kesulitan</span>
                        <Badge variant="outline">ENUM</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="sql" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>SQL Schema Definition</CardTitle>
                  <CardDescription>Script SQL untuk membuat struktur database</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-auto">
                    <pre className="text-sm">
{`-- Database: museum_education_system
-- Sistem Panduan Edukasi Digital Museum Lambung Mangkurat

-- Tabel Kategori
CREATE TABLE categories (
    kategori_id INT AUTO_INCREMENT PRIMARY KEY,
    nama_kategori VARCHAR(100) NOT NULL,
    deskripsi_kategori TEXT,
    gambar_kategori VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Tabel Pengunjung
CREATE TABLE visitors (
    visitor_id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE,
    no_telepon VARCHAR(20),
    tanggal_registrasi DATETIME DEFAULT CURRENT_TIMESTAMP,
    status_aktif BOOLEAN DEFAULT TRUE,
    INDEX idx_email (email),
    INDEX idx_tanggal_registrasi (tanggal_registrasi)
);

-- Tabel Koleksi
CREATE TABLE collections (
    collection_id INT AUTO_INCREMENT PRIMARY KEY,
    kategori_id INT NOT NULL,
    nama_koleksi VARCHAR(200) NOT NULL,
    deskripsi TEXT,
    tahun_koleksi INT,
    gambar_utama VARCHAR(255),
    lokasi_display VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (kategori_id) REFERENCES categories(kategori_id) ON DELETE CASCADE,
    INDEX idx_kategori (kategori_id),
    INDEX idx_tahun (tahun_koleksi)
);

-- Tabel Materi Edukasi
CREATE TABLE educational_materials (
    material_id INT AUTO_INCREMENT PRIMARY KEY,
    collection_id INT NOT NULL,
    judul VARCHAR(200) NOT NULL,
    konten LONGTEXT,
    tipe_media ENUM('text', 'image', 'video', 'audio', 'interactive') NOT NULL,
    url_media VARCHAR(255),
    durasi_estimasi INT COMMENT 'dalam menit',
    tingkat_kesulitan ENUM('pemula', 'menengah', 'lanjut') DEFAULT 'pemula',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (collection_id) REFERENCES collections(collection_id) ON DELETE CASCADE,
    INDEX idx_collection (collection_id),
    INDEX idx_tipe_media (tipe_media)
);

-- Tabel Progress Pembelajaran
CREATE TABLE learning_progress (
    progress_id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_id INT NOT NULL,
    material_id INT NOT NULL,
    waktu_mulai DATETIME DEFAULT CURRENT_TIMESTAMP,
    waktu_selesai DATETIME NULL,
    status_selesai BOOLEAN DEFAULT FALSE,
    persentase_selesai DECIMAL(5,2) DEFAULT 0.00,
    catatan TEXT,
    FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id) ON DELETE CASCADE,
    FOREIGN KEY (material_id) REFERENCES educational_materials(material_id) ON DELETE CASCADE,
    UNIQUE KEY unique_visitor_material (visitor_id, material_id),
    INDEX idx_visitor (visitor_id),
    INDEX idx_material (material_id),
    INDEX idx_waktu_mulai (waktu_mulai)
);

-- Tabel Kuis
CREATE TABLE quizzes (
    quiz_id INT AUTO_INCREMENT PRIMARY KEY,
    material_id INT NOT NULL,
    pertanyaan TEXT NOT NULL,
    pilihan_a VARCHAR(200) NOT NULL,
    pilihan_b VARCHAR(200) NOT NULL,
    pilihan_c VARCHAR(200) NOT NULL,
    pilihan_d VARCHAR(200),
    jawaban_benar CHAR(1) NOT NULL,
    penjelasan TEXT,
    tingkat_kesulitan ENUM('mudah', 'sedang', 'sulit') DEFAULT 'mudah',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (material_id) REFERENCES educational_materials(material_id) ON DELETE CASCADE,
    INDEX idx_material_quiz (material_id)
);

-- Tabel Hasil Kuis
CREATE TABLE quiz_results (
    result_id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_id INT NOT NULL,
    quiz_id INT NOT NULL,
    jawaban_dipilih CHAR(1) NOT NULL,
    is_correct BOOLEAN NOT NULL,
    waktu_jawab DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id) ON DELETE CASCADE,
    INDEX idx_visitor_quiz (visitor_id, quiz_id)
);`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            
            <TabsContent value="constraints" className="mt-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Primary Keys</CardTitle>
                    <CardDescription>Kunci utama untuk setiap tabel</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="font-mono text-sm font-medium">visitors.visitor_id</div>
                        <div className="text-xs text-muted-foreground">AUTO_INCREMENT, UNIQUE</div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="font-mono text-sm font-medium">categories.kategori_id</div>
                        <div className="text-xs text-muted-foreground">AUTO_INCREMENT, UNIQUE</div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="font-mono text-sm font-medium">collections.collection_id</div>
                        <div className="text-xs text-muted-foreground">AUTO_INCREMENT, UNIQUE</div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="font-mono text-sm font-medium">educational_materials.material_id</div>
                        <div className="text-xs text-muted-foreground">AUTO_INCREMENT, UNIQUE</div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                        <div className="font-mono text-sm font-medium">learning_progress.progress_id</div>
                        <div className="text-xs text-muted-foreground">AUTO_INCREMENT, UNIQUE</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Foreign Keys</CardTitle>
                    <CardDescription>Referensi antar tabel</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                        <div className="font-mono text-sm font-medium">collections.kategori_id</div>
                        <div className="text-xs text-muted-foreground">→ categories.kategori_id</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                        <div className="font-mono text-sm font-medium">educational_materials.collection_id</div>
                        <div className="text-xs text-muted-foreground">→ collections.collection_id</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                        <div className="font-mono text-sm font-medium">learning_progress.visitor_id</div>
                        <div className="text-xs text-muted-foreground">→ visitors.visitor_id</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                        <div className="font-mono text-sm font-medium">learning_progress.material_id</div>
                        <div className="text-xs text-muted-foreground">→ educational_materials.material_id</div>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg border-l-4 border-green-500">
                        <div className="font-mono text-sm font-medium">quizzes.material_id</div>
                        <div className="text-xs text-muted-foreground">→ educational_materials.material_id</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Indexes</CardTitle>
                    <CardDescription>Indeks untuk optimasi query</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                        <div className="font-mono text-sm font-medium">idx_email</div>
                        <div className="text-xs text-muted-foreground">visitors.email (UNIQUE)</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                        <div className="font-mono text-sm font-medium">idx_kategori</div>
                        <div className="text-xs text-muted-foreground">collections.kategori_id</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                        <div className="font-mono text-sm font-medium">idx_visitor_material</div>
                        <div className="text-xs text-muted-foreground">learning_progress (visitor_id, material_id)</div>
                      </div>
                      <div className="p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                        <div className="font-mono text-sm font-medium">idx_tipe_media</div>
                        <div className="text-xs text-muted-foreground">educational_materials.tipe_media</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Business Rules</CardTitle>
                    <CardDescription>Aturan bisnis dan validasi data</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                        <div className="font-medium text-sm">Email Unik</div>
                        <div className="text-xs text-muted-foreground">Setiap pengunjung memiliki email yang unik</div>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                        <div className="font-medium text-sm">Progress Tracking</div>
                        <div className="text-xs text-muted-foreground">Satu pengunjung hanya memiliki satu progress per materi</div>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                        <div className="font-medium text-sm">Cascade Delete</div>
                        <div className="text-xs text-muted-foreground">Penghapusan kategori akan menghapus koleksi terkait</div>
                      </div>
                      <div className="p-3 bg-purple-50 rounded-lg border-l-4 border-purple-500">
                        <div className="font-medium text-sm">Enum Validation</div>
                        <div className="text-xs text-muted-foreground">Tipe media dan tingkat kesulitan terbatas pada nilai tertentu</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}