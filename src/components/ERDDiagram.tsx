import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

export function ERDDiagram() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Entity Relationship Diagram (ERD)</CardTitle>
          <CardDescription>
            Diagram hubungan entitas untuk sistem basis data panduan edukasi digital Museum Lambung Mangkurat dengan manajemen admin
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* ERD Visual Representation */}
          <div className="bg-slate-50 p-8 rounded-lg border-2 border-dashed border-slate-200 mb-6">
            <svg viewBox="0 0 1200 800" className="w-full h-auto">
              {/* Entities */}
              
              {/* Admin Entity */}
              <g>
                <rect x="50" y="50" width="180" height="140" fill="#DC2626" stroke="#991B1B" strokeWidth="2" rx="8"/>
                <text x="140" y="75" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">ADMIN</text>
                <text x="140" y="95" textAnchor="middle" fill="white" fontSize="10">(ADMINISTRATOR)</text>
                <line x1="60" y1="105" x2="220" y2="105" stroke="white" strokeWidth="1"/>
                <text x="70" y="120" fill="white" fontSize="9">• admin_id (PK)</text>
                <text x="70" y="135" fill="white" fontSize="9">• username</text>
                <text x="70" y="150" fill="white" fontSize="9">• email</text>
                <text x="70" y="165" fill="white" fontSize="9">• password_hash</text>
                <text x="70" y="180" fill="white" fontSize="9">• role</text>
              </g>

              {/* Visitor Entity */}
              <g>
                <rect x="300" y="50" width="180" height="120" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2" rx="8"/>
                <text x="390" y="75" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">PENGUNJUNG</text>
                <text x="390" y="95" textAnchor="middle" fill="white" fontSize="10">(VISITOR)</text>
                <line x1="310" y1="105" x2="470" y2="105" stroke="white" strokeWidth="1"/>
                <text x="320" y="120" fill="white" fontSize="9">• visitor_id (PK)</text>
                <text x="320" y="135" fill="white" fontSize="9">• nama</text>
                <text x="320" y="150" fill="white" fontSize="9">• email</text>
                <text x="320" y="165" fill="white" fontSize="9">• tanggal_kunjungan</text>
              </g>

              {/* Category Entity */}
              <g>
                <rect x="50" y="250" width="180" height="140" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2" rx="8"/>
                <text x="140" y="275" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">KATEGORI</text>
                <text x="140" y="295" textAnchor="middle" fill="white" fontSize="10">(CATEGORY)</text>
                <line x1="60" y1="305" x2="220" y2="305" stroke="white" strokeWidth="1"/>
                <text x="70" y="320" fill="white" fontSize="9">• kategori_id (PK)</text>
                <text x="70" y="335" fill="white" fontSize="9">• nama_kategori</text>
                <text x="70" y="350" fill="white" fontSize="9">• deskripsi_kategori</text>
                <text x="70" y="365" fill="white" fontSize="9">• created_by (FK)</text>
                <text x="70" y="380" fill="white" fontSize="9">• gambar_kategori</text>
              </g>

              {/* Collection Entity */}
              <g>
                <rect x="300" y="250" width="180" height="160" fill="#10B981" stroke="#047857" strokeWidth="2" rx="8"/>
                <text x="390" y="275" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">KOLEKSI</text>
                <text x="390" y="295" textAnchor="middle" fill="white" fontSize="10">(COLLECTION)</text>
                <line x1="310" y1="305" x2="470" y2="305" stroke="white" strokeWidth="1"/>
                <text x="320" y="320" fill="white" fontSize="9">• collection_id (PK)</text>
                <text x="320" y="335" fill="white" fontSize="9">• nama_koleksi</text>
                <text x="320" y="350" fill="white" fontSize="9">• deskripsi</text>
                <text x="320" y="365" fill="white" fontSize="9">• kategori_id (FK)</text>
                <text x="320" y="380" fill="white" fontSize="9">• created_by (FK)</text>
                <text x="320" y="395" fill="white" fontSize="9">• gambar_utama</text>
              </g>

              {/* Educational Material Entity */}
              <g>
                <rect x="550" y="50" width="180" height="160" fill="#F59E0B" stroke="#D97706" strokeWidth="2" rx="8"/>
                <text x="640" y="75" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">MATERI EDUKASI</text>
                <text x="640" y="95" textAnchor="middle" fill="white" fontSize="10">(EDUCATIONAL_MATERIAL)</text>
                <line x1="560" y1="105" x2="720" y2="105" stroke="white" strokeWidth="1"/>
                <text x="570" y="120" fill="white" fontSize="9">• material_id (PK)</text>
                <text x="570" y="135" fill="white" fontSize="9">• judul</text>
                <text x="570" y="150" fill="white" fontSize="9">• konten</text>
                <text x="570" y="165" fill="white" fontSize="9">• tipe_media</text>
                <text x="570" y="180" fill="white" fontSize="9">• collection_id (FK)</text>
                <text x="570" y="195" fill="white" fontSize="9">• created_by (FK)</text>
              </g>

              {/* Learning Progress Entity */}
              <g>
                <rect x="550" y="250" width="180" height="140" fill="#EF4444" stroke="#DC2626" strokeWidth="2" rx="8"/>
                <text x="640" y="275" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">PROGRESS BELAJAR</text>
                <text x="640" y="295" textAnchor="middle" fill="white" fontSize="10">(LEARNING_PROGRESS)</text>
                <line x1="560" y1="305" x2="720" y2="305" stroke="white" strokeWidth="1"/>
                <text x="570" y="320" fill="white" fontSize="9">• progress_id (PK)</text>
                <text x="570" y="335" fill="white" fontSize="9">• visitor_id (FK)</text>
                <text x="570" y="350" fill="white" fontSize="9">• material_id (FK)</text>
                <text x="570" y="365" fill="white" fontSize="9">• status_selesai</text>
                <text x="570" y="380" fill="white" fontSize="9">• waktu_akses</text>
              </g>

              {/* Quiz Entity */}
              <g>
                <rect x="800" y="50" width="180" height="160" fill="#06B6D4" stroke="#0891B2" strokeWidth="2" rx="8"/>
                <text x="890" y="75" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">KUIS</text>
                <text x="890" y="95" textAnchor="middle" fill="white" fontSize="10">(QUIZ)</text>
                <line x1="810" y1="105" x2="970" y2="105" stroke="white" strokeWidth="1"/>
                <text x="820" y="120" fill="white" fontSize="9">• quiz_id (PK)</text>
                <text x="820" y="135" fill="white" fontSize="9">• pertanyaan</text>
                <text x="820" y="150" fill="white" fontSize="9">• pilihan_a/b/c/d</text>
                <text x="820" y="165" fill="white" fontSize="9">• jawaban_benar</text>
                <text x="820" y="180" fill="white" fontSize="9">• material_id (FK)</text>
                <text x="820" y="195" fill="white" fontSize="9">• created_by (FK)</text>
              </g>

              {/* Content Management Entity */}
              <g>
                <rect x="800" y="250" width="180" height="140" fill="#F97316" stroke="#EA580C" strokeWidth="2" rx="8"/>
                <text x="890" y="275" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">MANAJEMEN KONTEN</text>
                <text x="890" y="295" textAnchor="middle" fill="white" fontSize="10">(CONTENT_MANAGEMENT)</text>
                <line x1="810" y1="305" x2="970" y2="305" stroke="white" strokeWidth="1"/>
                <text x="820" y="320" fill="white" fontSize="9">• log_id (PK)</text>
                <text x="820" y="335" fill="white" fontSize="9">• admin_id (FK)</text>
                <text x="820" y="350" fill="white" fontSize="9">• action_type</text>
                <text x="820" y="365" fill="white" fontSize="9">• target_table</text>
                <text x="820" y="380" fill="white" fontSize="9">• timestamp</text>
              </g>

              {/* Admin Activity Log Entity */}
              <g>
                <rect x="300" y="450" width="180" height="140" fill="#BE123C" stroke="#9F1239" strokeWidth="2" rx="8"/>
                <text x="390" y="475" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">LOG AKTIVITAS</text>
                <text x="390" y="495" textAnchor="middle" fill="white" fontSize="10">(ACTIVITY_LOG)</text>
                <line x1="310" y1="505" x2="470" y2="505" stroke="white" strokeWidth="1"/>
                <text x="320" y="520" fill="white" fontSize="9">• log_id (PK)</text>
                <text x="320" y="535" fill="white" fontSize="9">• admin_id (FK)</text>
                <text x="320" y="550" fill="white" fontSize="9">• action_description</text>
                <text x="320" y="565" fill="white" fontSize="9">• ip_address</text>
                <text x="320" y="580" fill="white" fontSize="9">• timestamp</text>
              </g>

              {/* Relationships */}
              
              {/* Admin to Category (1:M) */}
              <line x1="140" y1="190" x2="140" y2="250" stroke="#374151" strokeWidth="2"/>
              <text x="150" y="220" fontSize="10" fill="#374151">membuat</text>
              <text x="120" y="200" fontSize="10" fill="#374151">1</text>
              <text x="120" y="240" fontSize="10" fill="#374151">M</text>

              {/* Admin to Collection (1:M) */}
              <line x1="230" y1="120" x2="300" y2="320" stroke="#374151" strokeWidth="2"/>
              <text x="250" y="220" fontSize="10" fill="#374151">mengelola</text>
              <text x="240" y="140" fontSize="10" fill="#374151">1</text>
              <text x="280" y="300" fontSize="10" fill="#374151">M</text>

              {/* Admin to Educational Material (1:M) */}
              <line x1="230" y1="100" x2="550" y2="130" stroke="#374151" strokeWidth="2"/>
              <text x="370" y="110" fontSize="10" fill="#374151">membuat</text>
              <text x="240" y="115" fontSize="10" fill="#374151">1</text>
              <text x="530" y="145" fontSize="10" fill="#374151">M</text>

              {/* Admin to Quiz (1:M) */}
              <line x1="230" y1="80" x2="800" y2="130" stroke="#374151" strokeWidth="2"/>
              <text x="500" y="100" fontSize="10" fill="#374151">membuat</text>
              <text x="240" y="95" fontSize="10" fill="#374151">1</text>
              <text x="780" y="145" fontSize="10" fill="#374151">M</text>

              {/* Admin to Content Management (1:M) */}
              <line x1="230" y1="150" x2="800" y2="320" stroke="#374151" strokeWidth="2"/>
              <text x="500" y="240" fontSize="10" fill="#374151">melakukan</text>
              <text x="240" y="165" fontSize="10" fill="#374151">1</text>
              <text x="780" y="305" fontSize="10" fill="#374151">M</text>

              {/* Admin to Activity Log (1:M) */}
              <line x1="140" y1="190" x2="390" y2="450" stroke="#374151" strokeWidth="2"/>
              <text x="250" y="320" fontSize="10" fill="#374151">tercatat</text>
              <text x="150" y="200" fontSize="10" fill="#374151">1</text>
              <text x="370" y="440" fontSize="10" fill="#374151">M</text>

              {/* Visitor to Learning Progress (1:M) */}
              <line x1="480" y1="110" x2="550" y2="320" stroke="#374151" strokeWidth="2"/>
              <text x="500" y="220" fontSize="10" fill="#374151">mengakses</text>
              <text x="490" y="125" fontSize="10" fill="#374151">1</text>
              <text x="530" y="305" fontSize="10" fill="#374151">M</text>

              {/* Category to Collection (1:M) */}
              <line x1="230" y1="320" x2="300" y2="330" stroke="#374151" strokeWidth="2"/>
              <text x="250" y="315" fontSize="10" fill="#374151">berisi</text>
              <text x="240" y="335" fontSize="10" fill="#374151">1</text>
              <text x="280" y="335" fontSize="10" fill="#374151">M</text>

              {/* Collection to Educational Material (1:M) */}
              <line x1="480" y1="150" x2="550" y2="150" stroke="#374151" strokeWidth="2"/>
              <text x="500" y="145" fontSize="10" fill="#374151">memiliki</text>
              <text x="490" y="165" fontSize="10" fill="#374151">1</text>
              <text x="530" y="165" fontSize="10" fill="#374151">M</text>

              {/* Educational Material to Quiz (1:M) */}
              <line x1="730" y1="130" x2="800" y2="130" stroke="#374151" strokeWidth="2"/>
              <text x="750" y="125" fontSize="10" fill="#374151">memiliki</text>
              <text x="740" y="145" fontSize="10" fill="#374151">1</text>
              <text x="780" y="145" fontSize="10" fill="#374151">M</text>

              {/* Educational Material to Learning Progress (1:M) */}
              <line x1="640" y1="210" x2="640" y2="250" stroke="#374151" strokeWidth="2"/>
              <text x="650" y="230" fontSize="10" fill="#374151">dipelajari</text>
              <text x="620" y="220" fontSize="10" fill="#374151">1</text>
              <text x="620" y="240" fontSize="10" fill="#374151">M</text>
            </svg>
          </div>

          {/* Entity Descriptions */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Admin (Administrator)</CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p><strong>Primary Key:</strong> admin_id</p>
                <p><strong>Atribut:</strong> username, email, password_hash, role</p>
                <p><strong>Fungsi:</strong> Mengelola seluruh konten sistem</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Pengunjung (Visitor)</CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p><strong>Primary Key:</strong> visitor_id</p>
                <p><strong>Atribut:</strong> nama, email, tanggal_kunjungan</p>
                <p><strong>Fungsi:</strong> Menyimpan data pengunjung museum</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Kategori (Category)</CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p><strong>Primary Key:</strong> kategori_id</p>
                <p><strong>Foreign Key:</strong> created_by (admin_id)</p>
                <p><strong>Fungsi:</strong> Pengelompokan koleksi museum</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Koleksi (Collection)</CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p><strong>Primary Key:</strong> collection_id</p>
                <p><strong>Foreign Key:</strong> kategori_id, created_by</p>
                <p><strong>Fungsi:</strong> Data koleksi museum dan artefak</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Materi Edukasi</CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p><strong>Primary Key:</strong> material_id</p>
                <p><strong>Foreign Key:</strong> collection_id, created_by</p>
                <p><strong>Fungsi:</strong> Konten pembelajaran digital</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Log Aktivitas</CardTitle>
              </CardHeader>
              <CardContent className="text-xs space-y-1">
                <p><strong>Primary Key:</strong> log_id</p>
                <p><strong>Foreign Key:</strong> admin_id</p>
                <p><strong>Fungsi:</strong> Pencatatan aktivitas admin</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Keterangan Hubungan (Relationship) - Termasuk Admin</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3">
                <Badge variant="destructive">1:M</Badge>
                <span className="font-medium">Admin → Kategori</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu admin dapat membuat banyak kategori</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3">
                <Badge variant="destructive">1:M</Badge>
                <span className="font-medium">Admin → Koleksi</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu admin dapat mengelola banyak koleksi</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3">
                <Badge variant="destructive">1:M</Badge>
                <span className="font-medium">Admin → Materi Edukasi</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu admin dapat membuat banyak materi edukasi</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center gap-3">
                <Badge variant="destructive">1:M</Badge>
                <span className="font-medium">Admin → Kuis</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu admin dapat membuat banyak kuis</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Badge variant="outline">1:M</Badge>
                <span className="font-medium">Pengunjung → Progress Belajar</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu pengunjung dapat memiliki banyak progress pembelajaran</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Badge variant="outline">1:M</Badge>
                <span className="font-medium">Kategori → Koleksi</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu kategori dapat berisi banyak koleksi</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Badge variant="outline">1:M</Badge>
                <span className="font-medium">Koleksi → Materi Edukasi</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu koleksi dapat memiliki banyak materi edukasi</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <div className="flex items-center gap-3">
                <Badge variant="outline">1:M</Badge>
                <span className="font-medium">Materi Edukasi → Kuis</span>
              </div>
              <span className="text-sm text-muted-foreground">Satu materi edukasi dapat memiliki banyak kuis</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}