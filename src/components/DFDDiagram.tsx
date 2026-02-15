import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

export function DFDDiagram() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data Flow Diagram (DFD) Level 0</CardTitle>
          <CardDescription>
            Context Diagram - Gambaran umum sistem panduan edukasi digital Museum Lambung Mangkurat dengan admin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-50 p-8 rounded-lg border-2 border-dashed border-slate-200 mb-6">
            <svg viewBox="0 0 900 600" className="w-full h-auto">
              {/* External Entities */}
              <g>
                <rect x="50" y="100" width="120" height="60" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2" rx="8"/>
                <text x="110" y="125" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">PENGUNJUNG</text>
                <text x="110" y="140" textAnchor="middle" fill="white" fontSize="10">MUSEUM</text>
              </g>

              <g>
                <rect x="730" y="100" width="120" height="60" fill="#DC2626" stroke="#991B1B" strokeWidth="2" rx="8"/>
                <text x="790" y="125" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">ADMIN</text>
                <text x="790" y="140" textAnchor="middle" fill="white" fontSize="10">MUSEUM</text>
              </g>

              <g>
                <rect x="50" y="450" width="120" height="60" fill="#059669" stroke="#047857" strokeWidth="2" rx="8"/>
                <text x="110" y="475" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">SISTEM</text>
                <text x="110" y="490" textAnchor="middle" fill="white" fontSize="10">ANALYTICS</text>
              </g>

              {/* Central System */}
              <g>
                <circle cx="450" cy="300" r="120" fill="#10B981" stroke="#047857" strokeWidth="3"/>
                <text x="450" y="285" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">SISTEM</text>
                <text x="450" y="300" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">PANDUAN</text>
                <text x="450" y="315" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">EDUKASI</text>
                <text x="450" y="330" textAnchor="middle" fill="white" fontSize="10">DIGITAL</text>
              </g>

              {/* Data Flows - Pengunjung to System */}
              <g>
                <line x1="170" y1="120" x2="350" y2="220" stroke="#374151" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                <text x="220" y="160" fontSize="10" fill="#374151">Data Registrasi</text>
                <text x="220" y="175" fontSize="10" fill="#374151">Permintaan Konten</text>
              </g>

              <g>
                <line x1="350" y1="350" x2="170" y2="140" stroke="#374151" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                <text x="220" y="280" fontSize="10" fill="#374151">Materi Edukasi</text>
                <text x="220" y="295" fontSize="10" fill="#374151">Progress Belajar</text>
              </g>

              {/* Data Flows - Admin to System */}
              <g>
                <line x1="730" y1="120" x2="550" y2="220" stroke="#374151" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                <text x="630" y="160" fontSize="10" fill="#374151">Input Koleksi</text>
                <text x="630" y="175" fontSize="10" fill="#374151">Kelola Konten</text>
                <text x="630" y="190" fontSize="10" fill="#374151">Buat Kuis</text>
              </g>

              <g>
                <line x1="550" y1="350" x2="730" y2="140" stroke="#374151" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                <text x="630" y="280" fontSize="10" fill="#374151">Laporan</text>
                <text x="630" y="295" fontSize="10" fill="#374151">Statistik</text>
                <text x="630" y="310" fontSize="10" fill="#374151">Log Aktivitas</text>
              </g>

              {/* Data Flows - System to Analytics */}
              <g>
                <line x1="350" y1="400" x2="170" y2="470" stroke="#374151" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                <text x="220" y="430" fontSize="10" fill="#374151">Data Analytics</text>
                <text x="220" y="445" fontSize="10" fill="#374151">Metrics</text>
              </g>

              <g>
                <line x1="170" y1="450" x2="350" y2="380" stroke="#374151" strokeWidth="2" markerEnd="url(#arrowhead)"/>
                <text x="220" y="410" fontSize="10" fill="#374151">Insights</text>
              </g>

              {/* Arrow marker definition */}
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" 
                refX="10" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#374151"/>
                </marker>
              </defs>
            </svg>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Flow Diagram (DFD) Level 1</CardTitle>
          <CardDescription>
            Decomposisi proses utama dalam sistem panduan edukasi digital dengan proses admin
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="bg-slate-50 p-8 rounded-lg border-2 border-dashed border-slate-200 mb-6">
            <svg viewBox="0 0 1400 900" className="w-full h-auto">
              {/* External Entities */}
              <g>
                <rect x="50" y="50" width="100" height="50" fill="#3B82F6" stroke="#1E40AF" strokeWidth="2" rx="6"/>
                <text x="100" y="75" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">PENGUNJUNG</text>
              </g>

              <g>
                <rect x="1250" y="50" width="100" height="50" fill="#DC2626" stroke="#991B1B" strokeWidth="2" rx="6"/>
                <text x="1300" y="75" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">ADMIN</text>
              </g>

              {/* User Processes */}
              <g>
                <circle cx="250" cy="150" r="50" fill="#F59E0B" stroke="#D97706" strokeWidth="2"/>
                <text x="250" y="145" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">1.0</text>
                <text x="250" y="158" textAnchor="middle" fill="white" fontSize="9">REGISTRASI</text>
                <text x="250" y="170" textAnchor="middle" fill="white" fontSize="9">PENGUNJUNG</text>
              </g>

              <g>
                <circle cx="450" cy="150" r="50" fill="#F59E0B" stroke="#D97706" strokeWidth="2"/>
                <text x="450" y="145" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">2.0</text>
                <text x="450" y="158" textAnchor="middle" fill="white" fontSize="9">PENCARIAN</text>
                <text x="450" y="170" textAnchor="middle" fill="white" fontSize="9">KOLEKSI</text>
              </g>

              <g>
                <circle cx="650" cy="150" r="50" fill="#F59E0B" stroke="#D97706" strokeWidth="2"/>
                <text x="650" y="145" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">3.0</text>
                <text x="650" y="158" textAnchor="middle" fill="white" fontSize="9">AKSES MATERI</text>
                <text x="650" y="170" textAnchor="middle" fill="white" fontSize="9">EDUKASI</text>
              </g>

              <g>
                <circle cx="850" cy="150" r="50" fill="#F59E0B" stroke="#D97706" strokeWidth="2"/>
                <text x="850" y="145" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">4.0</text>
                <text x="850" y="158" textAnchor="middle" fill="white" fontSize="9">TRACKING</text>
                <text x="850" y="170" textAnchor="middle" fill="white" fontSize="9">PROGRESS</text>
              </g>

              {/* Admin Processes */}
              <g>
                <circle cx="1050" cy="150" r="50" fill="#DC2626" stroke="#991B1B" strokeWidth="2"/>
                <text x="1050" y="145" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">5.0</text>
                <text x="1050" y="158" textAnchor="middle" fill="white" fontSize="9">KELOLA</text>
                <text x="1050" y="170" textAnchor="middle" fill="white" fontSize="9">KATEGORI</text>
              </g>

              <g>
                <circle cx="1250" cy="150" r="50" fill="#DC2626" stroke="#991B1B" strokeWidth="2"/>
                <text x="1250" y="145" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">6.0</text>
                <text x="1250" y="158" textAnchor="middle" fill="white" fontSize="9">KELOLA</text>
                <text x="1250" y="170" textAnchor="middle" fill="white" fontSize="9">KOLEKSI</text>
              </g>

              <g>
                <circle cx="1050" cy="300" r="50" fill="#DC2626" stroke="#991B1B" strokeWidth="2"/>
                <text x="1050" y="295" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">7.0</text>
                <text x="1050" y="308" textAnchor="middle" fill="white" fontSize="9">KELOLA MATERI</text>
                <text x="1050" y="320" textAnchor="middle" fill="white" fontSize="9">EDUKASI</text>
              </g>

              <g>
                <circle cx="1250" cy="300" r="50" fill="#DC2626" stroke="#991B1B" strokeWidth="2"/>
                <text x="1250" y="295" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">8.0</text>
                <text x="1250" y="308" textAnchor="middle" fill="white" fontSize="9">KELOLA</text>
                <text x="1250" y="320" textAnchor="middle" fill="white" fontSize="9">KUIS</text>
              </g>

              <g>
                <circle cx="1150" cy="450" r="50" fill="#DC2626" stroke="#991B1B" strokeWidth="2"/>
                <text x="1150" y="445" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">9.0</text>
                <text x="1150" y="458" textAnchor="middle" fill="white" fontSize="9">ANALYTICS &</text>
                <text x="1150" y="470" textAnchor="middle" fill="white" fontSize="9">REPORTING</text>
              </g>

              {/* Data Stores */}
              <g>
                <rect x="150" y="400" width="150" height="30" fill="none" stroke="#8B5CF6" strokeWidth="2"/>
                <text x="170" y="420" fontSize="10" fill="#8B5CF6">D1: Data Pengunjung</text>
              </g>

              <g>
                <rect x="350" y="400" width="150" height="30" fill="none" stroke="#8B5CF6" strokeWidth="2"/>
                <text x="370" y="420" fontSize="10" fill="#8B5CF6">D2: Data Koleksi</text>
              </g>

              <g>
                <rect x="550" y="400" width="150" height="30" fill="none" stroke="#8B5CF6" strokeWidth="2"/>
                <text x="570" y="420" fontSize="10" fill="#8B5CF6">D3: Materi Edukasi</text>
              </g>

              <g>
                <rect x="750" y="400" width="150" height="30" fill="none" stroke="#8B5CF6" strokeWidth="2"/>
                <text x="770" y="420" fontSize="10" fill="#8B5CF6">D4: Progress Belajar</text>
              </g>

              <g>
                <rect x="950" y="400" width="150" height="30" fill="none" stroke="#8B5CF6" strokeWidth="2"/>
                <text x="970" y="420" fontSize="10" fill="#8B5CF6">D5: Data Admin</text>
              </g>

              <g>
                <rect x="1150" y="400" width="150" height="30" fill="none" stroke="#8B5CF6" strokeWidth="2"/>
                <text x="1170" y="420" fontSize="10" fill="#8B5CF6">D6: Log Aktivitas</text>
              </g>

              {/* Data Flows - User processes */}
              <g>
                <line x1="150" y1="75" x2="200" y2="150" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="160" y="110" fontSize="8" fill="#374151">data_registrasi</text>
              </g>

              <g>
                <line x1="300" y1="150" x2="400" y2="150" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="330" y="145" fontSize="8" fill="#374151">info_pengunjung</text>
              </g>

              <g>
                <line x1="500" y1="150" x2="600" y2="150" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="530" y="145" fontSize="8" fill="#374151">data_koleksi</text>
              </g>

              <g>
                <line x1="700" y1="150" x2="800" y2="150" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="730" y="145" fontSize="8" fill="#374151">progress_akses</text>
              </g>

              {/* Data Flows - Admin processes */}
              <g>
                <line x1="1250" y1="100" x2="1050" y2="100" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="1120" y="95" fontSize="8" fill="#374151">kelola_kategori</text>
              </g>

              <g>
                <line x1="1300" y1="100" x2="1250" y2="100" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="1260" y="95" fontSize="8" fill="#374151">kelola_koleksi</text>
              </g>

              <g>
                <line x1="1300" y1="250" x2="1050" y2="250" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="1120" y="245" fontSize="8" fill="#374151">kelola_materi</text>
              </g>

              <g>
                <line x1="1300" y1="275" x2="1250" y2="275" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="1260" y="270" fontSize="8" fill="#374151">kelola_kuis</text>
              </g>

              <g>
                <line x1="1300" y1="400" x2="1150" y2="400" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="1180" y="395" fontSize="8" fill="#374151">req_analytics</text>
              </g>

              {/* Data Store connections */}
              <g>
                <line x1="250" y1="200" x2="225" y2="400" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="220" y="300" fontSize="8" fill="#374151">simpan_data</text>
              </g>

              <g>
                <line x1="1050" y1="200" x2="425" y2="400" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="700" y="300" fontSize="8" fill="#374151">update_koleksi</text>
              </g>

              <g>
                <line x1="1050" y1="350" x2="625" y2="400" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="800" y="375" fontSize="8" fill="#374151">update_materi</text>
              </g>

              <g>
                <line x1="1150" y1="500" x2="1225" y2="430" stroke="#374151" strokeWidth="1.5" markerEnd="url(#arrowhead2)"/>
                <text x="1160" y="465" fontSize="8" fill="#374151">log_aktivitas</text>
              </g>

              {/* Arrow marker definition */}
              <defs>
                <marker id="arrowhead2" markerWidth="8" markerHeight="6" 
                refX="8" refY="3" orient="auto">
                  <polygon points="0 0, 8 3, 0 6" fill="#374151"/>
                </marker>
              </defs>
            </svg>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Deskripsi Proses DFD - Termasuk Proses Admin</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h3 className="font-semibold text-lg mb-3">Proses Pengunjung</h3>
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-orange-500">1.0</Badge>
                    <h4 className="font-medium">Registrasi Pengunjung</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pendaftaran pengunjung baru, validasi data, dan penyimpanan informasi pengunjung ke database.
                  </p>
                </div>

                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-orange-500">2.0</Badge>
                    <h4 className="font-medium">Pencarian Koleksi</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pencarian dan filtering koleksi museum berdasarkan kategori, periode, atau kata kunci.
                  </p>
                </div>

                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-orange-500">3.0</Badge>
                    <h4 className="font-medium">Akses Materi Edukasi</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pengambilan dan penyajian materi edukasi digital yang terkait dengan koleksi museum.
                  </p>
                </div>

                <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-orange-500">4.0</Badge>
                    <h4 className="font-medium">Tracking Progress</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pemantauan dan pencatatan progress pembelajaran pengunjung, termasuk materi yang telah diakses.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-lg mb-3">Proses Admin</h3>
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-red-500">5.0</Badge>
                    <h4 className="font-medium">Kelola Kategori</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pengelolaan kategori koleksi, termasuk penambahan, editing, dan penghapusan kategori.
                  </p>
                </div>

                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-red-500">6.0</Badge>
                    <h4 className="font-medium">Kelola Koleksi</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pengelolaan koleksi museum, termasuk upload foto, deskripsi, dan informasi detail koleksi.
                  </p>
                </div>

                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-red-500">7.0</Badge>
                    <h4 className="font-medium">Kelola Materi Edukasi</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pembuatan dan pengelolaan materi edukasi digital dengan berbagai tipe media.
                  </p>
                </div>

                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-red-500">8.0</Badge>
                    <h4 className="font-medium">Kelola Kuis</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pembuatan dan pengelolaan kuis interaktif untuk evaluasi pembelajaran pengunjung.
                  </p>
                </div>

                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className="bg-red-500">9.0</Badge>
                    <h4 className="font-medium">Analytics & Reporting</h4>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Proses pembuatan laporan dan analisis data pengunjung, konten, dan aktivitas sistem.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h4 className="font-medium mb-2">Data Store Extended</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• D1: Data Pengunjung - informasi registrasi dan profil</li>
                <li>• D2: Data Koleksi - katalog museum dengan foto dan deskripsi</li>
                <li>• D3: Materi Edukasi - konten pembelajaran digital</li>
                <li>• D4: Progress Belajar - tracking pembelajaran pengunjung</li>
                <li>• D5: Data Admin - informasi akun dan hak akses admin</li>
                <li>• D6: Log Aktivitas - pencatatan aktivitas admin dan sistem</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}