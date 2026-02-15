import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useMuseumData } from './MuseumDataContext';
import { 
  BookOpen, 
  Clock, 
  CheckCircle, 
  PlayCircle, 
  FileText, 
  Image, 
  Video, 
  HeadphonesIcon,
  Award,
  Users,
  TrendingUp
} from 'lucide-react';

export function EducationalContent() {
  const { materials, collections, categories } = useMuseumData();
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});

  // Map categories with counts - menggunakan data real dari context
  const categoriesWithCounts = categories.map(category => {
    // Hitung jumlah koleksi per kategori
    const categoryCollections = collections.filter(col => col.kategori_id === category.id);
    
    // Hitung jumlah materi per kategori (materi yang terkait dengan koleksi di kategori ini)
    const categoryMaterials = materials.filter(mat => {
      const collection = categoryCollections.find(col => col.id === mat.collection_id);
      return !!collection;
    });
    
    return {
      id: category.id,
      name: category.nama_kategori,
      description: category.deskripsi_kategori,
      image: category.gambar_kategori,
      collections: categoryCollections.length,
      materials: categoryMaterials.length
    };
  });

  // Map materials to display format with progress
  const materialsWithProgress = materials.map((material, index) => {
    // Temukan koleksi terkait
    const relatedCollection = collections.find(col => col.id === material.collection_id);
    const relatedCategory = relatedCollection ? categories.find(cat => cat.id === relatedCollection.kategori_id) : null;
    
    return {
      id: material.id,
      title: material.judul,
      type: material.tipe_media,
      duration: material.durasi_estimasi,
      difficulty: material.tingkat_kesulitan,
      description: material.konten,
      collectionName: relatedCollection?.nama_koleksi || 'Koleksi Umum',
      categoryName: relatedCategory?.nama_kategori || 'Kategori Umum',
      progress: index === 0 ? 75 : index === 1 ? 30 : 0, // Mock progress - you can save this in localStorage later
      completed: index === 0, // Mock completed status - first material completed
      categoryId: relatedCategory?.id || 1
    };
  });

  const quizzes = [
    {
      id: 1,
      materialId: 1,
      question: "Siapa pendiri Kerajaan Banjar?",
      options: {
        a: "Sultan Suriansyah",
        b: "Pangeran Antasari", 
        c: "Sultan Adam",
        d: "Lambung Mangkurat"
      },
      correct: "a",
      explanation: "Sultan Suriansyah adalah pendiri sekaligus raja pertama Kerajaan Banjar yang memerintah pada abad ke-16."
    },
    {
      id: 2,
      materialId: 2,
      question: "Apa ciri khas utama rumah tradisional Banjar?",
      options: {
        a: "Atap datar",
        b: "Atap bubungan tinggi",
        c: "Tidak memiliki tiang",
        d: "Terbuat dari beton"
      },
      correct: "b",
      explanation: "Rumah tradisional Banjar memiliki ciri khas atap bubungan tinggi yang melambangkan status sosial dan kepercayaan."
    }
  ];

  // Gunakan data real dari context
  const visitorStats = {
    totalVisitors: 1247,
    activeToday: 89,
    completedMaterials: materials.length * 684, // Mock: rata-rata setiap materi diselesaikan 684 kali
    averageProgress: 68
  };

  const getMediaIcon = (type) => {
    switch (type) {
      case 'video': return <Video className="h-4 w-4" />;
      case 'image': return <Image className="h-4 w-4" />;
      case 'audio': return <HeadphonesIcon className="h-4 w-4" />;
      case 'interactive': return <PlayCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'pemula': return 'bg-green-500';
      case 'menengah': return 'bg-yellow-500';
      case 'lanjut': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getDifficultyBadgeColor = (difficulty) => {
    switch (difficulty) {
      case 'pemula': return 'bg-green-100 text-green-700 border-green-200';
      case 'menengah': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'lanjut': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getMediaBadgeColor = (type) => {
    switch (type) {
      case 'video': return 'bg-blue-100 text-blue-700';
      case 'image': return 'bg-green-100 text-green-700';
      case 'audio': return 'bg-purple-100 text-purple-700';
      case 'interactive': return 'bg-orange-100 text-orange-700';
      case 'text': return 'bg-gray-100 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Pengunjung</p>
                <p className="text-2xl font-semibold">{visitorStats.totalVisitors}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Aktif Hari Ini</p>
                <p className="text-2xl font-semibold">{visitorStats.activeToday}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Materi Diselesaikan</p>
                <p className="text-2xl font-semibold">{visitorStats.completedMaterials}</p>
              </div>
              <Award className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Rata-rata Progress</p>
                <p className="text-2xl font-semibold">{visitorStats.averageProgress}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="categories" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="categories">Kategori</TabsTrigger>
          <TabsTrigger value="materials">Materi Edukasi</TabsTrigger>
          <TabsTrigger value="quiz">Kuis</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categoriesWithCounts.map((category) => (
              <Card key={category.id} className="overflow-hidden">
                <div className="aspect-video bg-cover bg-center" 
                     style={{ backgroundImage: `url(${category.image})` }}>
                  <div className="h-full bg-black bg-opacity-40 flex items-end p-4">
                    <div className="text-white">
                      <h3 className="font-semibold">{category.name}</h3>
                      <p className="text-sm opacity-90">{category.description}</p>
                    </div>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex gap-3">
                      <Badge variant="outline" className="border-blue-300 text-blue-700">
                        {category.collections} Koleksi
                      </Badge>
                      <Badge variant="outline" className="border-green-300 text-green-700">
                        {category.materials} Materi
                      </Badge>
                    </div>
                  </div>
                  <Button className="w-full bg-yellow-600 hover:bg-yellow-700 text-black">
                    Jelajahi Kategori
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {categoriesWithCounts.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Belum ada kategori tersedia.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="materials" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {materialsWithProgress.map((material) => (
              <Card key={material.id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {getMediaIcon(material.type)}
                        {material.title}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {material.description}
                      </CardDescription>
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs border-yellow-400 text-yellow-700">
                          📚 {material.collectionName}
                        </Badge>
                      </div>
                    </div>
                    {material.completed && (
                      <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-1" />
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm flex-wrap">
                      <div className="flex items-center gap-1 text-gray-600">
                        <Clock className="h-4 w-4" />
                        {material.duration} menit
                      </div>
                      <Badge className={`capitalize border-0 ${getDifficultyBadgeColor(material.difficulty)}`}>
                        <div className={`h-2 w-2 rounded-full mr-1.5 ${getDifficultyColor(material.difficulty)}`} />
                        {material.difficulty}
                      </Badge>
                      <Badge className={`border-0 capitalize ${getMediaBadgeColor(material.type)}`}>
                        {getMediaIcon(material.type)}
                        <span className="ml-1.5">{material.type}</span>
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{material.progress}%</span>
                      </div>
                      <Progress value={material.progress} className="h-2" />
                    </div>

                    <div className="flex gap-2">
                      <Button 
                        className="flex-1"
                        variant={material.completed ? "outline" : "default"}
                        onClick={() => setSelectedMaterial(material)}
                      >
                        {material.completed ? "Tinjau Ulang" : "Lanjutkan"}
                      </Button>
                      {material.progress > 0 && (
                        <Button variant="outline" size="icon">
                          <BookOpen className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {materialsWithProgress.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Belum ada materi edukasi tersedia.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="quiz" className="mt-6">
          <div className="space-y-6">
            {quizzes.map((quiz) => (
              <Card key={quiz.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Kuis: {materialsWithProgress.find(m => m.id === quiz.materialId)?.title || 'Materi Pembelajaran'}
                  </CardTitle>
                  <CardDescription>
                    Uji pemahaman Anda tentang materi yang telah dipelajari
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-50 rounded-lg">
                      <h4 className="font-medium mb-3">{quiz.question}</h4>
                      <div className="space-y-2">
                        {Object.entries(quiz.options).map(([key, value]) => (
                          <label key={key} className="flex items-center space-x-3 cursor-pointer">
                            <input
                              type="radio"
                              name={`quiz_${quiz.id}`}
                              value={key}
                              onChange={(e) => setQuizAnswers({
                                ...quizAnswers,
                                [quiz.id]: e.target.value
                              })}
                              className="text-primary focus:ring-primary"
                            />
                            <span className="text-sm">{key.toUpperCase()}. {value}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {quizAnswers[quiz.id] && (
                      <div className={`p-4 rounded-lg ${
                        quizAnswers[quiz.id] === quiz.correct 
                          ? 'bg-green-50 border border-green-200' 
                          : 'bg-red-50 border border-red-200'
                      }`}>
                        <div className="flex items-center gap-2 mb-2">
                          {quizAnswers[quiz.id] === quiz.correct ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <div className="h-5 w-5 rounded-full bg-red-600 flex items-center justify-center">
                              <span className="text-white text-xs">✕</span>
                            </div>
                          )}
                          <span className={`font-medium ${
                            quizAnswers[quiz.id] === quiz.correct ? 'text-green-800' : 'text-red-800'
                          }`}>
                            {quizAnswers[quiz.id] === quiz.correct ? 'Benar!' : 'Salah!'}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {quiz.explanation}
                        </p>
                      </div>
                    )}

                    <Button 
                      disabled={!quizAnswers[quiz.id]}
                      onClick={() => {
                        // Quiz submission logic would go here
                      }}
                    >
                      Submit Jawaban
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Progress Pembelajaran</CardTitle>
                <CardDescription>
                  Ringkasan kemajuan belajar pengunjung
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {materialsWithProgress.map((material) => (
                    <div key={material.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {getMediaIcon(material.type)}
                        <div>
                          <div className="font-medium text-sm">{material.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {material.duration} menit • {material.difficulty}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-medium">{material.progress}%</div>
                        {material.completed && (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Prestasi</CardTitle>
                <CardDescription>
                  Badge dan pencapaian yang telah diraih
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                    <Award className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                    <div className="font-medium text-sm">Pemula Sejarah</div>
                    <div className="text-xs text-muted-foreground">3 materi selesai</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <BookOpen className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <div className="font-medium text-sm">Budaya Explorer</div>
                    <div className="text-xs text-muted-foreground">5 kategori dijelajahi</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                    <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <div className="font-medium text-sm">Quick Learner</div>
                    <div className="text-xs text-muted-foreground">10 kuis benar</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <div className="font-medium text-sm">Consistent</div>
                    <div className="text-xs text-muted-foreground">7 hari berturut-turut</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}