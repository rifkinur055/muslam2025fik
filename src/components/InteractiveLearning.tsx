import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { 
  ArrowLeft,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  XCircle,
  Lightbulb,
  Award,
  Clock,
  Volume2,
  VolumeX,
  Maximize,
  ChevronRight,
  Star
} from 'lucide-react';

interface LearningModule {
  id: number;
  title: string;
  description: string;
  duration: string;
  difficulty: string;
  image: string;
  content: {
    introduction: string;
    sections: Array<{
      title: string;
      content: string;
      image?: string;
      quiz?: {
        question: string;
        options: string[];
        correct: number;
        explanation: string;
      };
    }>;
  };
}

interface InteractiveLearningProps {
  module: LearningModule;
  onBack: () => void;
  onComplete: (moduleId: number, score: number) => void;
}

export function InteractiveLearning({ module, onBack, onComplete }: InteractiveLearningProps) {
  const [currentSection, setCurrentSection] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [showQuizResult, setShowQuizResult] = useState<Record<number, boolean>>({});
  const [moduleCompleted, setModuleCompleted] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  const totalSections = module.content.sections.length || 1;
  const progressPercentage = totalSections > 0 ? ((currentSection + 1) / totalSections) * 100 : 100;

  const handleNextSection = () => {
    // If no sections, complete immediately
    if (!module.content.sections || module.content.sections.length === 0) {
      const score = 100;
      setFinalScore(score);
      setModuleCompleted(true);
      onComplete(module.id, score);
      return;
    }

    if (currentSection < totalSections - 1) {
      setCurrentSection(currentSection + 1);
      setProgress(progressPercentage);
    } else if (!moduleCompleted) {
      // Calculate final score
      let correctAnswers = 0;
      let totalQuizzes = 0;
      
      module.content.sections.forEach((section, index) => {
        if (section.quiz) {
          totalQuizzes++;
          if (quizAnswers[index] === section.quiz.correct) {
            correctAnswers++;
          }
        }
      });
      
      const score = totalQuizzes > 0 ? Math.round((correctAnswers / totalQuizzes) * 100) : 100;
      setFinalScore(score);
      setModuleCompleted(true);
      onComplete(module.id, score);
    }
  };

  const handlePreviousSection = () => {
    if (currentSection > 0) {
      setCurrentSection(currentSection - 1);
    }
  };

  const handleQuizAnswer = (sectionIndex: number, answerIndex: number) => {
    setQuizAnswers({ ...quizAnswers, [sectionIndex]: answerIndex });
    setShowQuizResult({ ...showQuizResult, [sectionIndex]: true });
  };

  const currentSectionData = module.content.sections && module.content.sections.length > 0 
    ? module.content.sections[currentSection] 
    : null;
  const hasQuiz = currentSectionData?.quiz;
  const quizAnswered = showQuizResult[currentSection];
  const quizCorrect = hasQuiz && quizAnswers[currentSection] === currentSectionData.quiz!.correct;

  if (moduleCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Award className="h-10 w-10 text-green-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-green-800 mb-2">Selamat!</h2>
            <p className="text-green-600 mb-6">Anda telah menyelesaikan modul pembelajaran</p>
            
            <div className="bg-white rounded-lg p-4 mb-6">
              <div className="text-3xl font-bold text-green-600 mb-1">{finalScore}%</div>
              <div className="text-sm text-gray-600">Skor Akhir</div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">XP Diperoleh:</span>
                <span className="font-semibold text-green-600">+{finalScore} XP</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Badge:</span>
                <Badge className="bg-yellow-100 text-yellow-800">
                  <Star className="h-3 w-3 mr-1" />
                  Ahli {module.title.split(' ')[0]}
                </Badge>
              </div>
            </div>
            
            <div className="flex gap-3 mt-8">
              <Button variant="outline" onClick={onBack} className="flex-1">
                Kembali
              </Button>
              <Button className="flex-1 bg-green-600 hover:bg-green-700">
                Modul Berikutnya
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white sticky top-0 z-50 border-b">
        <div className="flex items-center justify-between p-4">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1 mx-4">
            <div className="text-center">
              <h1 className="font-semibold text-sm truncate">{module.title}</h1>
              <div className="text-xs text-gray-500">
                {currentSection + 1} dari {totalSections}
              </div>
            </div>
            <Progress value={progressPercentage} className="h-1 mt-2" />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsMuted(!isMuted)}>
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm">
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="p-4 space-y-6 pb-24">
        {/* Media Section */}
        {currentSectionData?.image && (
          <Card className="overflow-hidden">
            <div className="aspect-video bg-black relative">
              <ImageWithFallback
                src={currentSectionData.image}
                alt={currentSectionData.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <Button
                  size="lg"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm"
                >
                  {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Content Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {module.content.sections.length > 0 && (
                <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 font-semibold text-sm">
                  {currentSection + 1}
                </div>
              )}
              {currentSectionData?.title || module.title}
            </CardTitle>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {module.duration}
              </div>
              <Badge variant="outline">{module.difficulty}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none">
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {currentSectionData?.content || module.content.introduction}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Quiz Section */}
        {hasQuiz && (
          <Card className="border-purple-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-800">
                <Lightbulb className="h-5 w-5" />
                Kuis Pemahaman
              </CardTitle>
              <CardDescription>
                Uji pemahaman Anda tentang materi yang baru dipelajari
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-medium text-purple-800 mb-3">
                    {currentSectionData.quiz!.question}
                  </h4>
                  <div className="space-y-2">
                    {currentSectionData.quiz!.options.map((option, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuizAnswer(currentSection, index)}
                        disabled={quizAnswered}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${
                          quizAnswered
                            ? index === currentSectionData.quiz!.correct
                              ? 'bg-green-100 border-green-300 text-green-800'
                              : index === quizAnswers[currentSection]
                              ? 'bg-red-100 border-red-300 text-red-800'
                              : 'bg-gray-100 border-gray-300 text-gray-600'
                            : 'bg-white border-gray-300 hover:bg-purple-50 hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full border flex items-center justify-center text-sm font-medium ${
                            quizAnswered && index === currentSectionData.quiz!.correct
                              ? 'bg-green-600 border-green-600 text-white'
                              : quizAnswered && index === quizAnswers[currentSection]
                              ? 'bg-red-600 border-red-600 text-white'
                              : 'border-gray-400'
                          }`}>
                            {quizAnswered && index === currentSectionData.quiz!.correct ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : quizAnswered && index === quizAnswers[currentSection] ? (
                              <XCircle className="h-4 w-4" />
                            ) : (
                              String.fromCharCode(65 + index)
                            )}
                          </div>
                          <span>{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {quizAnswered && (
                  <div className={`p-4 rounded-lg ${
                    quizCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      {quizCorrect ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      <span className={`font-medium ${
                        quizCorrect ? 'text-green-800' : 'text-red-800'
                      }`}>
                        {quizCorrect ? 'Benar!' : 'Kurang Tepat'}
                      </span>
                    </div>
                    <p className={`text-sm ${
                      quizCorrect ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {currentSectionData.quiz!.explanation}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Key Points */}
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-800 text-sm">Poin Penting</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm text-blue-700">
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span>Koleksi ini merupakan bagian penting dari warisan budaya Banjar</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span>Teknik pembuatan menunjukkan kemahiran tinggi pengrajin tradisional</span>
              </li>
              <li className="flex items-start gap-2">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <span>Memiliki nilai spiritual dan simbolis dalam masyarakat Banjar</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Navigation Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
        <div className="flex items-center justify-between gap-4">
          <Button
            variant="outline"
            onClick={handlePreviousSection}
            disabled={currentSection === 0}
            className="flex-1"
          >
            Sebelumnya
          </Button>
          
          <div className="text-center">
            <div className="text-xs text-gray-500 mb-1">Progress</div>
            <div className="font-semibold text-sm">
              {Math.round(progressPercentage)}%
            </div>
          </div>
          
          <Button
            onClick={handleNextSection}
            disabled={hasQuiz && !quizAnswered}
            className="flex-1 bg-amber-600 hover:bg-amber-700"
          >
            {!module.content.sections || module.content.sections.length === 0 
              ? 'Selesai' 
              : currentSection === totalSections - 1 
              ? 'Selesai' 
              : 'Selanjutnya'}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}