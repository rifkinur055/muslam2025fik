import React from 'react';
import { Card } from './ui/card';

export function FlowGraphPengunjung() {
  return (
    <div className="w-full h-full bg-white p-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Flow Graph - Registrasi Pengunjung</h2>
        <p className="text-sm text-gray-600 mt-2">Diagram Alir Proses Pendaftaran Pengunjung Museum</p>
      </div>

      <svg viewBox="0 0 800 1800" className="w-full h-auto" xmlns="http://www.w3.org/2000/svg">
        {/* Define Arrow Marker */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="10"
            refX="9"
            refY="3"
            orient="auto"
          >
            <polygon points="0 0, 10 3, 0 6" fill="#4B5563" />
          </marker>
          
          {/* Node Shadow Filter */}
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.3"/>
          </filter>
        </defs>

        {/* Node 1: START */}
        <ellipse cx="400" cy="50" rx="80" ry="40" fill="#10B981" stroke="#059669" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="58" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">START</text>
        
        {/* Arrow 1 */}
        <line x1="400" y1="90" x2="400" y2="130" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Node 2: Input Form */}
        <rect x="280" y="130" width="240" height="80" rx="10" fill="#3B82F6" stroke="#2563EB" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="160" textAnchor="middle" fill="white" fontSize="14" fontWeight="bold">INPUT</text>
        <text x="400" y="180" textAnchor="middle" fill="white" fontSize="12">name, domicile,</text>
        <text x="400" y="198" textAnchor="middle" fill="white" fontSize="12">numberOfPeople</text>
        
        {/* Arrow 2 */}
        <line x1="400" y1="210" x2="400" y2="250" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Node 3: Validasi Nama */}
        <path d="M 400 250 L 500 310 L 400 370 L 300 310 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="305" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">name.length</text>
        <text x="400" y="325" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">>= 2 ?</text>
        
        {/* Arrow False - Nama */}
        <line x1="500" y1="310" x2="600" y2="310" stroke="#EF4444" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="540" y="305" fill="#EF4444" fontSize="12" fontWeight="bold">False</text>
        
        {/* Error Box - Nama */}
        <rect x="600" y="280" width="160" height="60" rx="8" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2"/>
        <text x="680" y="305" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="bold">Error:</text>
        <text x="680" y="322" textAnchor="middle" fill="#991B1B" fontSize="10">"Nama minimal 2 karakter"</text>
        
        {/* Return Arrow - Nama */}
        <path d="M 680 280 L 680 170" stroke="#EF4444" strokeWidth="2" fill="none" strokeDasharray="5,5"/>
        <line x1="680" y1="170" x2="520" y2="170" stroke="#EF4444" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Arrow True - Nama */}
        <line x1="400" y1="370" x2="400" y2="410" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="415" y="395" fill="#10B981" fontSize="12" fontWeight="bold">True</text>
        
        {/* Node 4: Validasi Domisili */}
        <path d="M 400 410 L 500 470 L 400 530 L 300 470 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="465" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">domicile.length</text>
        <text x="400" y="485" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">>= 3 ?</text>
        
        {/* Arrow False - Domisili */}
        <line x1="500" y1="470" x2="600" y2="470" stroke="#EF4444" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="540" y="465" fill="#EF4444" fontSize="12" fontWeight="bold">False</text>
        
        {/* Error Box - Domisili */}
        <rect x="600" y="440" width="160" height="60" rx="8" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2"/>
        <text x="680" y="465" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="bold">Error:</text>
        <text x="680" y="482" textAnchor="middle" fill="#991B1B" fontSize="10">"Domisili minimal 3 karakter"</text>
        
        {/* Return Arrow - Domisili */}
        <path d="M 680 440 L 680 170" stroke="#EF4444" strokeWidth="2" fill="none" strokeDasharray="5,5"/>
        
        {/* Arrow True - Domisili */}
        <line x1="400" y1="530" x2="400" y2="570" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="415" y="555" fill="#10B981" fontSize="12" fontWeight="bold">True</text>
        
        {/* Node 5: Validasi Jumlah Orang */}
        <path d="M 400 570 L 500 630 L 400 690 L 300 630 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="625" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">numberOfPeople</text>
        <text x="400" y="645" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold">1-100 ?</text>
        
        {/* Arrow False - Jumlah */}
        <line x1="500" y1="630" x2="600" y2="630" stroke="#EF4444" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="540" y="625" fill="#EF4444" fontSize="12" fontWeight="bold">False</text>
        
        {/* Error Box - Jumlah */}
        <rect x="600" y="600" width="160" height="60" rx="8" fill="#FEE2E2" stroke="#EF4444" strokeWidth="2"/>
        <text x="680" y="625" textAnchor="middle" fill="#991B1B" fontSize="11" fontWeight="bold">Error:</text>
        <text x="680" y="642" textAnchor="middle" fill="#991B1B" fontSize="10">"Jumlah 1-100 orang"</text>
        
        {/* Return Arrow - Jumlah */}
        <path d="M 680 600 L 680 170" stroke="#EF4444" strokeWidth="2" fill="none" strokeDasharray="5,5"/>
        
        {/* Arrow True - Jumlah */}
        <line x1="400" y1="690" x2="400" y2="730" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="415" y="715" fill="#10B981" fontSize="12" fontWeight="bold">True</text>
        
        {/* Node 6: Process - Kirim ke Server */}
        <rect x="280" y="730" width="240" height="70" rx="10" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="760" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">PROCESS</text>
        <text x="400" y="782" textAnchor="middle" fill="white" fontSize="11">POST /api/register-visitor</text>
        
        {/* Arrow 6 */}
        <line x1="400" y1="800" x2="400" y2="840" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Node 7: Cek Duplikat */}
        <path d="M 400 840 L 500 900 L 400 960 L 300 900 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="895" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">Duplicate</text>
        <text x="400" y="915" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">Visitor ?</text>
        
        {/* Arrow True - Duplikat */}
        <line x1="500" y1="900" x2="600" y2="900" stroke="#F59E0B" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="540" y="895" fill="#F59E0B" fontSize="12" fontWeight="bold">True</text>
        
        {/* Warning Box - Duplikat */}
        <rect x="600" y="870" width="160" height="60" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2"/>
        <text x="680" y="895" textAnchor="middle" fill="#92400E" fontSize="11" fontWeight="bold">Warning:</text>
        <text x="680" y="912" textAnchor="middle" fill="#92400E" fontSize="10">"Sudah terdaftar hari ini"</text>
        
        {/* Skip to End from Duplicate */}
        <path d="M 680 930 L 680 1100 L 400 1100" stroke="#F59E0B" strokeWidth="2" fill="none" strokeDasharray="5,5" markerEnd="url(#arrowhead)"/>
        
        {/* Arrow False - Duplikat */}
        <line x1="400" y1="960" x2="400" y2="1000" stroke="#10B981" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        <text x="415" y="985" fill="#10B981" fontSize="12" fontWeight="bold">False</text>
        
        {/* Node 8: Save to Database */}
        <rect x="280" y="1000" width="240" height="70" rx="10" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="1030" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">PROCESS</text>
        <text x="400" y="1052" textAnchor="middle" fill="white" fontSize="11">Save to Supabase Database</text>
        
        {/* Arrow 8 */}
        <line x1="400" y1="1070" x2="400" y2="1110" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Node 9: Save to LocalStorage */}
        <rect x="280" y="1110" width="240" height="70" rx="10" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="1140" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">PROCESS</text>
        <text x="400" y="1162" textAnchor="middle" fill="white" fontSize="11">Save to localStorage</text>
        
        {/* Arrow 9 */}
        <line x1="400" y1="1180" x2="400" y2="1220" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Node 10: Dispatch Event */}
        <rect x="280" y="1220" width="240" height="70" rx="10" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="1250" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">PROCESS</text>
        <text x="400" y="1272" textAnchor="middle" fill="white" fontSize="11">Dispatch 'visitorRegistered'</text>
        
        {/* Arrow 10 */}
        <line x1="400" y1="1290" x2="400" y2="1330" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Node 11: Redirect */}
        <rect x="280" y="1330" width="240" height="70" rx="10" fill="#06B6D4" stroke="#0891B2" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="1360" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">OUTPUT</text>
        <text x="400" y="1382" textAnchor="middle" fill="white" fontSize="11">onComplete(visitorData)</text>
        
        {/* Arrow 11 */}
        <line x1="400" y1="1400" x2="400" y2="1440" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
        
        {/* Node 12: END */}
        <ellipse cx="400" cy="1480" rx="80" ry="40" fill="#EF4444" stroke="#DC2626" strokeWidth="3" filter="url(#shadow)"/>
        <text x="400" y="1488" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold">END</text>
        
        {/* Legend */}
        <g transform="translate(50, 1580)">
          <text x="0" y="0" fontSize="16" fontWeight="bold" fill="#1F2937">Legend:</text>
          
          {/* Start/End */}
          <ellipse cx="15" cy="30" rx="30" ry="15" fill="#10B981" stroke="#059669" strokeWidth="2"/>
          <text x="55" y="35" fontSize="12" fill="#4B5563">Start / End (Terminal)</text>
          
          {/* Input/Output */}
          <rect x="0" y="55" width="50" height="25" rx="5" fill="#3B82F6" stroke="#2563EB" strokeWidth="2"/>
          <text x="65" y="72" fontSize="12" fill="#4B5563">Input / Output</text>
          
          {/* Decision */}
          <path d="M 25 95 L 50 110 L 25 125 L 0 110 Z" fill="#F59E0B" stroke="#D97706" strokeWidth="2"/>
          <text x="65" y="115" fontSize="12" fill="#4B5563">Decision (Conditional)</text>
          
          {/* Process */}
          <rect x="0" y="140" width="50" height="25" rx="5" fill="#8B5CF6" stroke="#7C3AED" strokeWidth="2"/>
          <text x="65" y="157" fontSize="12" fill="#4B5563">Process</text>
          
          {/* Arrow */}
          <line x1="5" y1="180" x2="45" y2="180" stroke="#4B5563" strokeWidth="2" markerEnd="url(#arrowhead)"/>
          <text x="65" y="185" fontSize="12" fill="#4B5563">Flow Direction</text>
        </g>
        
        {/* Title Box */}
        <rect x="20" y="20" width="200" height="60" rx="8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="2"/>
        <text x="120" y="45" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400E">Node Numbers:</text>
        <text x="120" y="62" textAnchor="middle" fontSize="10" fill="#92400E">1-START → 12-END</text>
      </svg>

      {/* Table Penjelasan Node */}
      <div className="mt-8 max-w-4xl mx-auto">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Penjelasan Flow Graph</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-300 px-4 py-2 text-left">Node</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Tipe</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Deskripsi</th>
                  <th className="border border-gray-300 px-4 py-2 text-left">Baris Kode</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-300 px-4 py-2 font-semibold">1</td>
                  <td className="border border-gray-300 px-4 py-2">Terminal</td>
                  <td className="border border-gray-300 px-4 py-2">START - Mulai proses registrasi</td>
                  <td className="border border-gray-300 px-4 py-2">Line 106</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 font-semibold">2</td>
                  <td className="border border-gray-300 px-4 py-2">Input</td>
                  <td className="border border-gray-300 px-4 py-2">Input data: name, domicile, numberOfPeople</td>
                  <td className="border border-gray-300 px-4 py-2">Line 109-114</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2 font-semibold">3</td>
                  <td className="border border-gray-300 px-4 py-2">Decision</td>
                  <td className="border border-gray-300 px-4 py-2">Validasi: name.length >= 2</td>
                  <td className="border border-gray-300 px-4 py-2">Line 118-121</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 font-semibold">4</td>
                  <td className="border border-gray-300 px-4 py-2">Decision</td>
                  <td className="border border-gray-300 px-4 py-2">Validasi: domicile.length >= 3</td>
                  <td className="border border-gray-300 px-4 py-2">Line 123-126</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2 font-semibold">5</td>
                  <td className="border border-gray-300 px-4 py-2">Decision</td>
                  <td className="border border-gray-300 px-4 py-2">Validasi: numberOfPeople 1-100</td>
                  <td className="border border-gray-300 px-4 py-2">Line 128-131</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 font-semibold">6</td>
                  <td className="border border-gray-300 px-4 py-2">Process</td>
                  <td className="border border-gray-300 px-4 py-2">Kirim data ke server (POST API)</td>
                  <td className="border border-gray-300 px-4 py-2">Line 134-138</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2 font-semibold">7</td>
                  <td className="border border-gray-300 px-4 py-2">Decision</td>
                  <td className="border border-gray-300 px-4 py-2">Cek duplikat pengunjung</td>
                  <td className="border border-gray-300 px-4 py-2">Line 139-141</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 font-semibold">8</td>
                  <td className="border border-gray-300 px-4 py-2">Process</td>
                  <td className="border border-gray-300 px-4 py-2">Simpan data ke Supabase database</td>
                  <td className="border border-gray-300 px-4 py-2">Line 134-147</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2 font-semibold">9</td>
                  <td className="border border-gray-300 px-4 py-2">Process</td>
                  <td className="border border-gray-300 px-4 py-2">Simpan data ke localStorage</td>
                  <td className="border border-gray-300 px-4 py-2">Line 143-144</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 font-semibold">10</td>
                  <td className="border border-gray-300 px-4 py-2">Process</td>
                  <td className="border border-gray-300 px-4 py-2">Trigger event 'visitorRegistered'</td>
                  <td className="border border-gray-300 px-4 py-2">Line 142</td>
                </tr>
                <tr>
                  <td className="border border-gray-300 px-4 py-2 font-semibold">11</td>
                  <td className="border border-gray-300 px-4 py-2">Output</td>
                  <td className="border border-gray-300 px-4 py-2">Panggil onComplete dengan visitor data</td>
                  <td className="border border-gray-300 px-4 py-2">Line 145</td>
                </tr>
                <tr className="bg-gray-50">
                  <td className="border border-gray-300 px-4 py-2 font-semibold">12</td>
                  <td className="border border-gray-300 px-4 py-2">Terminal</td>
                  <td className="border border-gray-300 px-4 py-2">END - Selesai proses registrasi</td>
                  <td className="border border-gray-300 px-4 py-2">Line 152</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 space-y-3">
            <div className="bg-blue-50 border-l-4 border-blue-500 p-3">
              <p className="text-sm text-blue-900">
                <span className="font-bold">Path Coverage:</span> Flow graph ini mencakup semua kemungkinan jalur eksekusi program, termasuk jalur error dan jalur sukses.
              </p>
            </div>
            <div className="bg-green-50 border-l-4 border-green-500 p-3">
              <p className="text-sm text-green-900">
                <span className="font-bold">Cyclomatic Complexity:</span> V(G) = E - N + 2P = 24 - 19 + 2(1) = 7
              </p>
            </div>
            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3">
              <p className="text-sm text-yellow-900">
                <span className="font-bold">Independent Paths:</span> Terdapat 7 jalur independen yang perlu diuji untuk mencapai 100% branch coverage.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
