import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useMuseumData } from './MuseumDataContext';
import { safeLocalStorage } from '../utils/localStorage';
import { toast } from 'sonner@2.0.3';
import { 
  ArrowLeft,
  Heart,
  Share,
  Eye,
  MapPin,
  Calendar,
  Info,
  MessageCircle,
  Star,
  Send,
  User
} from 'lucide-react';

interface CollectionDetailProps {
  collection: {
    id: number;
    title: string;
    category: string;
    image: string;
    year: string;
    location: string;
    likes: number;
    views: number;
    description?: string;
    nilai_sejarah?: string;
    klasifikasi?: string;
    bahan?: string;
    kondisi?: string;
    asal_usul?: string;
    cara_perolehan?: string;
    nomor_inventaris?: string;
    nomor_registrasi?: string;
    ruang_penyimpanan?: string;
  };
  onBack: () => void;
}

export function CollectionDetail({ collection, onBack }: CollectionDetailProps) {
  const { addComment, getCollectionComments, toggleCollectionLike } = useMuseumData();
  
  // Safety check
  if (!collection) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <Button onClick={onBack} variant="ghost" className="mb-4">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Kembali
        </Button>
        <p className="text-center text-gray-500">Koleksi tidak ditemukan</p>
      </div>
    );
  }
  
  const [isLiked, setIsLiked] = useState(() => {
    // Check if collection is already liked from localStorage
    const likedCollections = JSON.parse(safeLocalStorage.getItem('likedCollections') || '[]');
    return likedCollections.includes(collection.id);
  });
  const [commentForm, setCommentForm] = useState({
    visitor_name: '',
    comment_text: '',
    rating: 5
  });
  
  const collectionComments = getCollectionComments(collection.id);


  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: collection.title,
        text: `Lihat koleksi ${collection.title} di Museum Lambung Mangkurat`,
        url: window.location.href,
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const handleSubmitComment = () => {
    if (!commentForm.visitor_name.trim()) {
      toast.error('❌ Nama wajib diisi!');
      return;
    }
    if (!commentForm.comment_text.trim()) {
      toast.error('❌ Komentar wajib diisi!');
      return;
    }

    addComment({
      collection_id: collection.id,
      visitor_name: commentForm.visitor_name,
      comment_text: commentForm.comment_text,
      rating: commentForm.rating
    });

    toast.success('✅ Komentar berhasil dikirim!', {
      description: 'Komentar Anda akan ditampilkan setelah disetujui oleh admin'
    });

    setCommentForm({
      visitor_name: '',
      comment_text: '',
      rating: 5
    });
  };



  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 border-b">
        <div className="flex items-center justify-between p-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="font-semibold truncate mx-4">{collection.title}</h1>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                const newLikedState = toggleCollectionLike(collection.id);
                setIsLiked(newLikedState);
              }}
              className={isLiked ? "text-red-500" : ""}
            >
              <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
            <Button variant="ghost" size="sm" onClick={handleShare}>
              <Share className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Collection Image */}
      <div className="relative">
        <div className="aspect-video bg-black">
          <ImageWithFallback
            src={collection.image}
            alt={collection.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Overlay Info */}
        <div className="absolute top-4 left-4 right-4">
          <div className="flex items-center justify-between">
            <Badge className="bg-amber-600 text-white">{collection.category}</Badge>
            <div className="flex items-center gap-4 text-white text-sm">
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {collection.views}
              </div>
              <div className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                {collection.likes}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 space-y-6 mt-6">
        {/* Basic Info */}
        <Card>
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">{collection.title}</h2>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4 text-amber-600" />
                <span>{collection.year}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 text-amber-600" />
                <span>{collection.location}</span>
              </div>
            </div>

            <p className="text-gray-700 leading-relaxed">
              {collection.description || "Koleksi berharga dari Museum Lambung Mangkurat yang memiliki nilai sejarah dan budaya tinggi. Artefak ini merupakan bagian dari warisan budaya Kalimantan Selatan yang perlu dilestarikan dan dipelajari oleh generasi mendatang."}
            </p>
          </CardContent>
        </Card>

        {/* Detailed Information */}
        {(collection.nilai_sejarah || collection.klasifikasi || collection.bahan || collection.kondisi || collection.asal_usul || collection.cara_perolehan) && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5 text-amber-600" />
                Informasi Detail
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {collection.nilai_sejarah && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-2">Nilai Sejarah</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {collection.nilai_sejarah}
                  </p>
                </div>
              )}
              
              {collection.klasifikasi && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-2">Klasifikasi</h4>
                  <Badge variant="outline" className="text-xs">
                    {collection.klasifikasi}
                  </Badge>
                </div>
              )}

              {collection.bahan && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-2">Bahan</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {collection.bahan}
                  </p>
                </div>
              )}

              {collection.kondisi && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-2">Kondisi</h4>
                  <Badge variant="outline" className="text-xs">
                    {collection.kondisi}
                  </Badge>
                </div>
              )}

              {collection.asal_usul && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-2">Asal Usul</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {collection.asal_usul}
                  </p>
                </div>
              )}

              {collection.cara_perolehan && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-800 mb-2">Cara Perolehan</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {collection.cara_perolehan}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Comments Section */}
        <Card className="border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-blue-600" />
              Komentar & Masukan ({collectionComments.length})
            </CardTitle>
            <CardDescription>
              Bagikan pendapat atau pertanyaan Anda tentang koleksi ini
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Comment Form */}
            <div className="space-y-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-semibold text-gray-800">Tulis Komentar</h4>
              
              <div className="space-y-2">
                <Label htmlFor="visitor-name">Nama Anda</Label>
                <Input
                  id="visitor-name"
                  value={commentForm.visitor_name}
                  onChange={(e) => setCommentForm({...commentForm, visitor_name: e.target.value})}
                  placeholder="Masukkan nama Anda..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rating">Rating</Label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setCommentForm({...commentForm, rating: star})}
                      className="focus:outline-none transition-colors"
                    >
                      <Star 
                        className={`h-6 w-6 ${
                          star <= commentForm.rating 
                            ? 'fill-yellow-400 text-yellow-400' 
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-sm text-gray-600 ml-2">
                    {commentForm.rating} / 5
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment-text">Komentar</Label>
                <Textarea
                  id="comment-text"
                  value={commentForm.comment_text}
                  onChange={(e) => setCommentForm({...commentForm, comment_text: e.target.value})}
                  placeholder="Tulis komentar, pertanyaan, atau masukan Anda..."
                  rows={4}
                />
              </div>

              <Button 
                onClick={handleSubmitComment}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Send className="h-4 w-4 mr-2" />
                Kirim Komentar
              </Button>
            </div>

            {/* Display Comments */}
            {collectionComments.length > 0 ? (
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800">
                  Komentar Pengunjung
                </h4>
                {collectionComments.map((comment) => (
                  <div 
                    key={comment.id} 
                    className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <User className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-gray-800">
                            {comment.visitor_name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {new Date(comment.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>
                      {comment.rating && (
                        <div className="flex items-center gap-1">
                          {[...Array(comment.rating)].map((_, i) => (
                            <Star 
                              key={i} 
                              className="h-4 w-4 fill-yellow-400 text-yellow-400" 
                            />
                          ))}
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 leading-relaxed">
                      {comment.comment_text}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <MessageCircle className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">Belum ada komentar untuk koleksi ini.</p>
                <p className="text-xs mt-1">Jadilah yang pertama berkomentar!</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button 
            className="bg-amber-600 hover:bg-amber-700" 
            size="lg"
            onClick={onBack}
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Kembali
          </Button>
          <Button 
            variant={isLiked ? "default" : "outline"} 
            size="lg"
            className={isLiked ? "bg-red-500 hover:bg-red-600 text-white" : ""}
            onClick={() => {
              const newLikedState = toggleCollectionLike(collection.id);
              setIsLiked(newLikedState);
            }}
          >
            <Heart className={`h-5 w-5 mr-2 ${isLiked ? 'fill-current' : ''}`} />
            {isLiked ? 'Tersimpan' : 'Simpan'}
          </Button>
        </div>
      </div>
    </div>
  );
}