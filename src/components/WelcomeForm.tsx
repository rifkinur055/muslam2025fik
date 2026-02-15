import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  User,
  ChevronRight,
  Heart,
  BookOpen,
  Sparkles,
  Users,
  Home,
  AlertCircle,
  CheckCircle,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { visitorsApi } from "../utils/supabase/api";
import { safeLocalStorage } from "../utils/localStorage";

// Logo Museum - Imported from uploaded asset
import logoMuseum from 'figma:asset/f6f2b5ca6b25eaa3e6a1938f8bcf0bd348e615c4.png';

interface VisitorData {
  name: string;
  domicile: string;
  numberOfPeople: number;
  visitDate: string;
  visitTime: string;
}

interface WelcomeFormProps {
  onComplete: (visitorData: VisitorData) => void;
  onAdminAccess?: () => void;
}

export function WelcomeForm({ onComplete, onAdminAccess }: WelcomeFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    domicile: "",
    numberOfPeople: "",
  });
  const [errors, setErrors] = useState({
    name: "",
    domicile: "",
    numberOfPeople: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<string>("");
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [logoClickTimer, setLogoClickTimer] = useState<NodeJS.Timeout | null>(null);
  const [showAdminDialog, setShowAdminDialog] = useState(false);
  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");

  const validateForm = () => {
    const newErrors = {
      name: "",
      domicile: "",
      numberOfPeople: "",
    };

    if (!formData.name.trim()) {
      newErrors.name = "Nama wajib diisi";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Nama minimal 2 karakter";
    }

    if (!formData.domicile.trim()) {
      newErrors.domicile = "Domisili wajib diisi";
    } else if (formData.domicile.trim().length < 3) {
      newErrors.domicile = "Domisili minimal 3 karakter";
    }

    const numberOfPeopleNum = parseInt(formData.numberOfPeople);
    if (!formData.numberOfPeople) {
      newErrors.numberOfPeople = "Jumlah orang wajib diisi";
    } else if (
      isNaN(numberOfPeopleNum) ||
      numberOfPeopleNum < 1
    ) {
      newErrors.numberOfPeople = "Jumlah orang minimal 1";
    } else if (numberOfPeopleNum > 100) {
      newErrors.numberOfPeople = "Jumlah orang maksimal 100";
    }

    setErrors(newErrors);
    return (
      !newErrors.name &&
      !newErrors.domicile &&
      !newErrors.numberOfPeople
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Prevent double submission
    if (isSubmitting) {
      console.log('Already submitting, ignoring duplicate click');
      return;
    }

    setIsSubmitting(true);
    setDuplicateWarning("");

    try {
      const now = new Date();
      // Get local date in Indonesia timezone (WIB/WITA/WIT)
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const visitDate = `${year}-${month}-${day}`;
      const visitorName = formData.name.trim();

      console.log('=== STARTING REGISTRATION PROCESS ===');
      console.log('Visitor Name:', visitorName);
      console.log('Visit Date:', visitDate);

      const visitorData: VisitorData = {
        name: visitorName,
        domicile: formData.domicile.trim(),
        numberOfPeople: parseInt(formData.numberOfPeople),
        visitDate: visitDate,
        visitTime: now.toTimeString().split(" ")[0],
      };

      console.log('Preparing visitor data to send to server:', {
        name: visitorData.name,
        domicile: visitorData.domicile,
        number_of_people: visitorData.numberOfPeople,
        visit_date: visitorData.visitDate,
        visit_time: visitorData.visitTime,
      });

      // Save to backend (Supabase)
      const createResponse = await visitorsApi.create({
        name: visitorData.name,
        domicile: visitorData.domicile,
        number_of_people: visitorData.numberOfPeople,
        visit_date: visitorData.visitDate,
        visit_time: visitorData.visitTime,
      });

      console.log('RAW Create visitor response:', JSON.stringify(createResponse, null, 2));
      console.log('Response success:', createResponse.success);
      console.log('Response error:', createResponse.error);
      console.log('Response data:', createResponse.data);

      // Check if server detected duplicate
      if (!createResponse.success && createResponse.error === 'DUPLICATE_VISITOR') {
        console.log('=== SERVER DETECTED DUPLICATE - BLOCKING REGISTRATION ===');
        console.log('Duplicate data from server:', createResponse.data);
        
        setDuplicateWarning(
          createResponse.message || `Anda sudah terdaftar hari ini. Registrasi tidak perlu dilakukan lagi.`
        );
        setIsSubmitting(false);
        
        // Use existing visitor data if available
        if (createResponse.data) {
          setTimeout(() => {
            const existingData: VisitorData = {
              name: createResponse.data.name,
              domicile: createResponse.data.domicile,
              numberOfPeople: createResponse.data.numberOfPeople,
              visitDate: createResponse.data.visitDate,
              visitTime: createResponse.data.visitTime,
            };
            
            console.log('Using existing visitor data:', existingData);
            
            // Mark as registered
            safeLocalStorage.setItem("isVisitorRegistered", "true");
            safeLocalStorage.setItem(
              "currentVisitor",
              JSON.stringify(existingData),
            );
            
            onComplete(existingData);
          }, 3000);
        }
        
        return;
      }

      if (!createResponse.success) {
        console.log('=== REGISTRATION FAILED ===');
        console.log('Error:', createResponse.error);
        throw new Error(createResponse.error || 'Failed to create visitor record');
      }

      // Dispatch custom event to trigger data reload in MuseumDataContext
      // This will fetch fresh data from Supabase and update localStorage
      window.dispatchEvent(new Event('visitorRegistered'));

      // Mark as registered
      safeLocalStorage.setItem("isVisitorRegistered", "true");
      safeLocalStorage.setItem(
        "currentVisitor",
        JSON.stringify(visitorData),
      );

      console.log('=== REGISTRATION COMPLETED SUCCESSFULLY ===');

      onComplete(visitorData);
    } catch (error) {
      console.error('=== ERROR DURING REGISTRATION ===', error);
      alert('Terjadi kesalahan saat mendaftar. Silakan coba lagi.');
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    // Clear duplicate warning when user modifies the form
    if (duplicateWarning) {
      setDuplicateWarning("");
    }
  };

  // Hidden admin access via logo clicks (5 clicks within 3 seconds)
  const handleLogoClick = () => {
    if (!onAdminAccess) return;

    setLogoClickCount((prev) => prev + 1);

    // Clear existing timer
    if (logoClickTimer) {
      clearTimeout(logoClickTimer);
    }

    // Set new timer
    const timer = setTimeout(() => {
      setLogoClickCount(0);
    }, 3000);
    setLogoClickTimer(timer);

    // Check if 5 clicks reached
    if (logoClickCount + 1 >= 5) {
      setLogoClickCount(0);
      if (logoClickTimer) {
        clearTimeout(logoClickTimer);
      }
      // Show password dialog instead of direct access
      setShowAdminDialog(true);
    }
  };

  // Handle admin login verification
  const handleAdminPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Admin credentials
    const ADMIN_USERNAME = "muslam2025";
    const ADMIN_PASSWORD = "museum2024";
    
    if (adminUsername === ADMIN_USERNAME && adminPassword === ADMIN_PASSWORD) {
      setShowAdminDialog(false);
      setAdminUsername("");
      setAdminPassword("");
      setAdminError("");
      if (onAdminAccess) {
        onAdminAccess();
      }
    } else if (adminUsername !== ADMIN_USERNAME) {
      setAdminError("Username salah! Silakan coba lagi.");
      setAdminPassword("");
    } else {
      setAdminError("Password salah! Silakan coba lagi.");
      setAdminPassword("");
    }
  };

  // Handle dialog close
  const handleDialogClose = () => {
    setShowAdminDialog(false);
    setAdminUsername("");
    setAdminPassword("");
    setAdminError("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50 flex items-center justify-center p-4 pattern-overlay">
      <div className="w-full max-w-md space-y-6">
        {/* Logo and Header */}
        <div className="text-center space-y-4">
          {/* Logo Resmi Museum Lambung Mangkurat - Hidden Admin Access */}
          <div 
            className="mx-auto w-28 h-28 cursor-pointer hover:scale-105 transition-transform"
            onClick={handleLogoClick}
            title="Logo Museum Lambung Mangkurat"
          >
            <img 
              src={logoMuseum} 
              alt="Logo Museum Lambung Mangkurat" 
              className="w-full h-full object-contain drop-shadow-2xl"
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 museum-text-shadow">
              Selamat Datang
            </h1>
            <p className="text-gray-600 font-medium">
              Museum Lambung Mangkurat
            </p>
            <p className="text-sm text-yellow-700 font-medium">
              Banjarbaru - Provinsi Kalimantan Selatan
            </p>
            <div className="flex items-center justify-center gap-1 text-xs text-gray-500 mt-2">
              <Sparkles className="h-3 w-3 text-yellow-500" />
              <span>Melestarikan Warisan Budaya Banjar</span>
              <Sparkles className="h-3 w-3 text-yellow-500" />
            </div>
          </div>
        </div>

        {/* Welcome Message */}
        <Card className="border-yellow-200 shadow-xl museum-card heritage-border">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center gap-2 text-yellow-600 mb-2">
              <Sparkles className="h-5 w-5" />
              <Heart className="h-5 w-5" />
              <BookOpen className="h-5 w-5" />
            </div>
            <CardTitle className="text-xl text-gray-800 museum-text-shadow">
              Daftar Kunjungan
            </CardTitle>
            <CardDescription className="text-gray-600 text-center">
              Silakan isi data diri Anda untuk memulai
              perjalanan eksplorasi budaya Banjar yang kaya akan
              sejarah dan tradisi leluhur
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Duplicate Warning Alert */}
              {duplicateWarning && (
                <Alert className="border-yellow-300 bg-yellow-50">
                  <div className="flex gap-2">
                    <AlertCircle className="h-4 w-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <AlertDescription className="text-sm text-yellow-800">
                        {duplicateWarning}
                        <div className="mt-2 flex items-center gap-2 text-xs text-yellow-700">
                          <CheckCircle className="h-3 w-3" />
                          <span>Anda akan dialihkan ke aplikasi dalam beberapa detik...</span>
                        </div>
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>
              )}

              {/* Name Input */}
              <div className="space-y-2">
                <Label
                  htmlFor="name"
                  className="text-gray-700 font-medium"
                >
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-yellow-600" />
                    Nama Lengkap
                  </div>
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Masukkan nama lengkap Anda"
                  value={formData.name}
                  onChange={(e) =>
                    handleInputChange("name", e.target.value)
                  }
                  className={`border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 traditional-shadow ${
                    errors.name
                      ? "border-red-500 bg-red-50"
                      : ""
                  }`}
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p className="text-sm text-red-600">
                    {errors.name}
                  </p>
                )}
              </div>

              {/* Domicile Input */}
              <div className="space-y-2">
                <Label
                  htmlFor="domicile"
                  className="text-gray-700 font-medium"
                >
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-yellow-600" />
                    Domisili
                  </div>
                </Label>
                <Input
                  id="domicile"
                  type="text"
                  placeholder="Kota/Kabupaten asal Anda"
                  value={formData.domicile}
                  onChange={(e) =>
                    handleInputChange(
                      "domicile",
                      e.target.value,
                    )
                  }
                  className={`border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 traditional-shadow ${
                    errors.domicile
                      ? "border-red-500 bg-red-50"
                      : ""
                  }`}
                  disabled={isSubmitting}
                />
                {errors.domicile && (
                  <p className="text-sm text-red-600">
                    {errors.domicile}
                  </p>
                )}
              </div>

              {/* Number of People Input */}
              <div className="space-y-2">
                <Label
                  htmlFor="numberOfPeople"
                  className="text-gray-700 font-medium"
                >
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-yellow-600" />
                    Jumlah Orang
                  </div>
                </Label>
                <Input
                  id="numberOfPeople"
                  type="number"
                  min="1"
                  max="100"
                  placeholder="Masukkan jumlah orang"
                  value={formData.numberOfPeople}
                  onChange={(e) =>
                    handleInputChange(
                      "numberOfPeople",
                      e.target.value,
                    )
                  }
                  className={`border-gray-300 focus:border-yellow-500 focus:ring-yellow-500 traditional-shadow ${
                    errors.numberOfPeople
                      ? "border-red-500 bg-red-50"
                      : ""
                  }`}
                  disabled={isSubmitting}
                />
                {errors.numberOfPeople && (
                  <p className="text-sm text-red-600">
                    {errors.numberOfPeople}
                  </p>
                )}
                <p className="text-xs text-gray-500">
                  Termasuk Anda dan anggota grup/keluarga yang
                  berkunjung bersama (maksimal 100 orang)
                </p>
              </div>

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full bg-museum-primary hover:opacity-90 text-black font-medium py-3 h-auto shadow-lg traditional-shadow museum-glow"
                disabled={isSubmitting || !!duplicateWarning}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                    {duplicateWarning ? 'Memeriksa data...' : 'Memproses Pendaftaran...'}
                  </div>
                ) : duplicateWarning ? (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Sudah Terdaftar
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    🏛️ Yuk, Masuk dan Jelajahi Museum!
                    <ChevronRight className="h-5 w-5" />
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3 text-center bg-gradient-to-b from-blue-50 to-blue-100 border-blue-200 museum-card">
            <BookOpen className="h-6 w-6 text-blue-600 mx-auto mb-1" />
            <div className="text-xs font-medium text-blue-800">
              Koleksi
            </div>
            <div className="text-xs text-blue-600">
              Bersejarah
            </div>
          </Card>
          <Card className="p-3 text-center bg-gradient-to-b from-green-50 to-green-100 border-green-200 museum-card">
            <Sparkles className="h-6 w-6 text-green-600 mx-auto mb-1" />
            <div className="text-xs font-medium text-green-800">
              Pembelajaran
            </div>
            <div className="text-xs text-green-600">
              Interaktif
            </div>
          </Card>
          <Card className="p-3 text-center bg-gradient-to-b from-purple-50 to-purple-100 border-purple-200 museum-card">
            <Heart className="h-6 w-6 text-purple-600 mx-auto mb-1" />
            <div className="text-xs font-medium text-purple-800">
              Budaya
            </div>
            <div className="text-xs text-purple-600">
              Banjar
            </div>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>
            Data Anda aman dan hanya digunakan untuk statistik
            kunjungan museum
          </p>
          <p className="text-xs mt-1 text-yellow-600 flex items-center justify-center gap-1">
            <Heart className="h-3 w-3" />
            Lestarikan Budaya Nusantara
            <Heart className="h-3 w-3" />
          </p>
        </div>
      </div>

      {/* Admin Password Dialog */}
      <Dialog open={showAdminDialog} onOpenChange={setShowAdminDialog}>
        <DialogContent className="sm:max-w-md border-yellow-200">
          <DialogHeader>
            <div className="flex items-center justify-center mb-2">
              <div className="p-3 bg-yellow-100 rounded-full">
                <ShieldCheck className="h-8 w-8 text-yellow-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-gray-900">
              Admin Access
            </DialogTitle>
            <DialogDescription className="text-center text-gray-600">
              Masukkan username dan password administrator untuk melanjutkan
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleAdminPasswordSubmit} className="space-y-4 mt-4">
            {adminError && (
              <Alert className="border-red-300 bg-red-50">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-sm text-red-800 ml-2">
                  {adminError}
                </AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="admin-username" className="text-gray-700 font-medium">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-yellow-600" />
                  Username
                </div>
              </Label>
              <Input
                id="admin-username"
                type="text"
                placeholder="Masukkan username admin"
                value={adminUsername}
                onChange={(e) => {
                  setAdminUsername(e.target.value);
                  setAdminError("");
                }}
                className="border-gray-300 focus:border-yellow-500 focus:ring-yellow-500"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password" className="text-gray-700 font-medium">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-yellow-600" />
                  Password
                </div>
              </Label>
              <Input
                id="admin-password"
                type="password"
                placeholder="Masukkan password admin"
                value={adminPassword}
                onChange={(e) => {
                  setAdminPassword(e.target.value);
                  setAdminError("");
                }}
                className="border-gray-300 focus:border-yellow-500 focus:ring-yellow-500"
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={handleDialogClose}
                className="flex-1 border-gray-300"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black"
              >
                <Lock className="h-4 w-4 mr-2" />
                Masuk
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
