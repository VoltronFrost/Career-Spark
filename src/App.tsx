import React, { useState, useEffect, useRef } from 'react';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Textarea } from './components/ui/textarea';
import { Badge } from './components/ui/badge';
import { Copy, Settings, Sparkles, Trash2, Download, User, CheckCircle, Plus, MessageSquare, FileText, TrendingUp, Briefcase, BarChart3, Users, Brain, Target, Clock, Star, Upload, File } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './components/ui/dialog';

// ... (keep all existing interfaces and mock functions)
interface Experience {
  id: string;
  rawInput: string;
  transformedBullets: string[];
  createdAt: string;
}

interface UserProfile {
  id: string;
  createdAt: string;
  experiences: Experience[];
}

interface InterviewQuestion {
  id: string;
  question: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

interface MicroInternship {
  id: string;
  title: string;
  company: string;
  duration: string;
  pay: string;
  skills: string[];
}

const mockAITransform = (input: string): string[] => {
  const lowerInput = input.toLowerCase();
  const bullets: string[] = [];
  
  if (lowerInput.includes('ran') || lowerInput.includes('managed') || lowerInput.includes('operated')) {
    const businessType = lowerInput.includes('food') ? 'food service' : 
                        lowerInput.includes('shop') ? 'retail' : 
                        lowerInput.includes('stall') ? 'street vending' : 'business';
    bullets.push(`Managed daily operations of a ${businessType} establishment, ensuring smooth workflow and customer satisfaction`);
  }
  
  if (lowerInput.includes('customer') || lowerInput.includes('clients') || lowerInput.includes('served')) {
    bullets.push('Delivered exceptional customer service, building lasting relationships and increasing repeat business');
  }
  
  if (lowerInput.includes('trained') || lowerInput.includes('team') || lowerInput.includes('helpers') || lowerInput.includes('staff')) {
    const teamSize = lowerInput.match(/\d+/)?.[0] || 'multiple';
    bullets.push(`Led and mentored a team of ${teamSize} individuals, fostering collaboration and professional growth`);
  }
  
  if (lowerInput.includes('cash') || lowerInput.includes('money') || lowerInput.includes('budget') || lowerInput.includes('supplies')) {
    bullets.push('Managed financial operations including cash handling, budget allocation, and cost optimization');
  }
  
  if (bullets.length === 0) {
    bullets.push('Contributed to organizational success through dedicated performance and initiative');
    bullets.push('Developed valuable skills in real-world professional environments');
  }
  
  return bullets.slice(0, 3);
};

const calculateReadinessScore = (experiences: Experience[]): number => {
  const totalBullets = experiences.reduce((sum, exp) => sum + exp.transformedBullets.length, 0);
  return Math.min(100, totalBullets * 10);
};

const trackAnalytics = (event: string, data?: any) => {
  const analytics = JSON.parse(localStorage.getItem('careerSparkAnalytics') || '{}');
  analytics[event] = (analytics[event] || 0) + 1;
  analytics.lastEvent = { event, data, timestamp: new Date().toISOString() };
  localStorage.setItem('careerSparkAnalytics', JSON.stringify(analytics));
};

const mockInterviewQuestions: InterviewQuestion[] = [
  { id: '1', question: 'Tell me about a time you handled a difficult customer', category: 'Customer Service', difficulty: 'medium' },
  { id: '2', question: 'Describe a situation where you had to learn something quickly', category: 'Adaptability', difficulty: 'easy' },
  { id: '3', question: 'How do you prioritize tasks when everything seems urgent?', category: 'Time Management', difficulty: 'hard' },
];

const mockInternships: MicroInternship[] = [
  { id: '1', title: 'Social Media Content Creator', company: 'TechStart Inc', duration: '5 hours', pay: '$50', skills: ['Social Media', 'Content Writing'] },
  { id: '2', title: 'Data Entry Assistant', company: 'DataCorp', duration: '3 hours', pay: '$30', skills: ['Typing', 'Attention to Detail'] },
  { id: '3', title: 'Customer Support Rep', company: 'ServiceHub', duration: '4 hours', pay: '$40', skills: ['Communication', 'Problem Solving'] },
];

export default function CareerSpark() {
  const [activeTab, setActiveTab] = useState('translator');
  const [input, setInput] = useState('');
  const [currentBullets, setCurrentBullets] = useState<string[]>([]);
  const [isTransforming, setIsTransforming] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  
  // Interview Simulator State
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [interviewAnswer, setInterviewAnswer] = useState('');
  const [interviewFeedback, setInterviewFeedback] = useState('');
  const [isAnalyzingAnswer, setIsAnalyzingAnswer] = useState(false);
  
  // ATS Scanner State
  const [resumeText, setResumeText] = useState('');
  const [atsScore, setAtsScore] = useState<number | null>(null);
  const [atsSuggestions, setAtsSuggestions] = useState<string[]>([]);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Analytics State
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    const savedProfile = localStorage.getItem('careerSparkProfile');
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    } else {
      const newProfile: UserProfile = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        experiences: []
      };
      setProfile(newProfile);
      localStorage.setItem('careerSparkProfile', JSON.stringify(newProfile));
    }
    
    const savedAnalytics = localStorage.getItem('careerSparkAnalytics');
    if (savedAnalytics) {
      setAnalytics(JSON.parse(savedAnalytics));
    }
    
    trackAnalytics('page_load');
  }, []);

  const handleTransform = () => {
    if (!input.trim()) return;
    
    setIsTransforming(true);
    trackAnalytics('transform_attempt', { inputLength: input.length });
    
    setTimeout(() => {
      const bullets = mockAITransform(input);
      setCurrentBullets(bullets);
      setIsTransforming(false);
      trackAnalytics('transform_success', { bulletCount: bullets.length });
    }, 1500);
  };

  const handleSaveBullets = () => {
    if (!profile || currentBullets.length === 0) return;
    
    const newExperience: Experience = {
      id: crypto.randomUUID(),
      rawInput: input,
      transformedBullets: currentBullets,
      createdAt: new Date().toISOString()
    };
    
    const updatedProfile = {
      ...profile,
      experiences: [...profile.experiences, newExperience]
    };
    
    setProfile(updatedProfile);
    localStorage.setItem('careerSparkProfile', JSON.stringify(updatedProfile));
    trackAnalytics('bullets_saved', { count: currentBullets.length });
    
    setInput('');
    setCurrentBullets([]);
  };

  const handleStartInterview = () => {
    const randomQuestion = mockInterviewQuestions[Math.floor(Math.random() * mockInterviewQuestions.length)];
    setCurrentQuestion(randomQuestion);
    setInterviewAnswer('');
    setInterviewFeedback('');
    trackAnalytics('interview_started');
  };

  const handleAnalyzeAnswer = () => {
    if (!interviewAnswer.trim()) return;
    
    setIsAnalyzingAnswer(true);
    trackAnalytics('interview_answer_analyzed');
    
    setTimeout(() => {
      const feedback = [
        "Good structure! Consider adding specific metrics.",
        "Try using the STAR method for more impact.",
        "Great example! Add quantifiable results.",
        "Clear communication! Include the outcome."
      ][Math.floor(Math.random() * 4)];
      setInterviewFeedback(feedback);
      setIsAnalyzingAnswer(false);
    }, 2000);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadedFileName(file.name);
    trackAnalytics('resume_upload_attempt', { fileName: file.name, fileSize: file.size });

    // Simulate file reading and processing
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      
      // Simulate processing delay
      setTimeout(() => {
        setResumeText(text);
        setIsUploading(false);
        trackAnalytics('resume_upload_success', { fileName: file.name });
        
        // Auto-scan after upload
        setTimeout(() => {
          handleScanResume();
        }, 500);
      }, 1500);
    };
    
    reader.onerror = () => {
      setIsUploading(false);
      setUploadedFileName('');
      trackAnalytics('resume_upload_error', { fileName: file.name });
    };
    
    reader.readAsText(file);
  };

  const handleScanResume = () => {
    if (!resumeText.trim()) return;
    
    trackAnalytics('resume_scanned');
    
    setTimeout(() => {
      const score = Math.floor(Math.random() * 30) + 70; // 70-100
      setAtsScore(score);
      setAtsSuggestions([
        "Add more action verbs",
        "Include quantifiable achievements",
        "Match keywords from job description",
        "Remove formatting inconsistencies",
        "Optimize for keyword density",
        "Ensure consistent date formatting"
      ].slice(0, Math.floor(Math.random() * 4) + 2));
    }, 1500);
  };

  const handleClearUpload = () => {
    setResumeText('');
    setUploadedFileName('');
    setAtsScore(null);
    setAtsSuggestions([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const readinessScore = profile ? calculateReadinessScore(profile.experiences) : 0;
  const totalBullets = profile?.experiences.reduce((sum, exp) => sum + exp.transformedBullets.length, 0) || 0;

  const tabs = [
    { id: 'translator', label: 'Experience Translator', icon: Sparkles },
    { id: 'interview', label: 'Interview Simulator', icon: MessageSquare },
    { id: 'scanner', label: 'ATS Scanner', icon: FileText },
    { id: 'internships', label: 'Micro-Internships', icon: Briefcase },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                CareerSpark
              </h1>
            </div>
            <Dialog open={showSettings} onOpenChange={setShowSettings}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Settings</DialogTitle>
                  <DialogDescription>Manage your profile and data</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <Button variant="outline" className="w-full">
                    <Download className="w-4 h-4 mr-2" />
                    Export All CV Bullets
                  </Button>
                  <Button variant="destructive" className="w-full">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All Data
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          
          {/* Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? 'default' : 'ghost'}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-2 whitespace-nowrap"
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </Button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Score Display */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-indigo-600">{readinessScore}%</div>
              <div className="text-sm text-gray-500">Readiness Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">{totalBullets}</div>
              <div className="text-sm text-gray-500">CV Bullets</div>
            </div>
          </div>
        </div>

        {/* Experience Translator Module */}
        {activeTab === 'translator' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-600" />
                    Experience Translator
                  </CardTitle>
                  <CardDescription>
                    Describe your work experience (gig, volunteer, family business, etc.)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder="I ran a food stall every weekend for 2 years. Managed cash, dealt with customers, ordered supplies, trained 3 helpers..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    className="min-h-32 resize-none"
                  />
                  <Button 
                    onClick={handleTransform} 
                    disabled={!input.trim() || isTransforming}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    {isTransforming ? 'Transforming...' : (
                      <>
                        <Sparkles className="w-4 h-4 mr-2" />
                        Transform into CV Bullets
                      </>
                    )}
                  </Button>

                  {currentBullets.length > 0 && (
                    <div className="space-y-3 mt-6">
                      <h4 className="font-semibold text-gray-900">Your Professional CV Bullets:</h4>
                      {currentBullets.map((bullet, index) => {
                        const bulletId = `current-${index}`;
                        return (
                          <div key={bulletId} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                            <p className="flex-1 text-gray-700">{bullet}</p>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                navigator.clipboard.writeText(bullet);
                                setCopiedId(bulletId);
                                setTimeout(() => setCopiedId(null), 2000);
                              }}
                            >
                              {copiedId === bulletId ? (
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                            </Button>
                          </div>
                        );
                      })}
                      <Button onClick={handleSaveBullets} className="w-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Save to Profile
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {profile && profile.experiences.length > 0 && (
                <Card className="shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5 text-purple-600" />
                      Your Saved CV Bullets
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {profile.experiences.map((exp) => (
                        <div key={exp.id} className="border rounded-lg p-4 bg-gray-50">
                          <div className="flex justify-between items-start mb-3">
                            <div className="text-sm text-gray-500">
                              {new Date(exp.createdAt).toLocaleDateString()}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const updatedProfile = {
                                  ...profile,
                                  experiences: profile.experiences.filter(e => e.id !== exp.id)
                                };
                                setProfile(updatedProfile);
                                localStorage.setItem('careerSparkProfile', JSON.stringify(updatedProfile));
                              }}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          <div className="space-y-2">
                            {exp.transformedBullets.map((bullet, index) => (
                              <div key={index} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-2 flex-shrink-0" />
                                <p className="text-sm text-gray-700 flex-1">{bullet}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card className="shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Next Steps</CardTitle>
                </CardHeader>
                <CardContent>
                  {totalBullets === 0 && (
                    <p className="text-sm text-gray-600">
                      Start by describing any work experience - even informal gigs count!
                    </p>
                  )}
                  {totalBullets > 0 && totalBullets < 3 && (
                    <p className="text-sm text-gray-600">
                      Try describing your volunteer work or side projects
                    </p>
                  )}
                  {totalBullets >= 3 && (
                    <div className="text-center py-4">
                      <Badge className="bg-green-100 text-green-800">
                        Ready for Job Applications!
                      </Badge>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Interview Simulator Module */}
        {activeTab === 'interview' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-indigo-600" />
                  AI Interview Simulator
                </CardTitle>
                <CardDescription>
                  Practice answering common interview questions with AI feedback
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {!currentQuestion ? (
                  <div className="text-center py-8">
                    <Brain className="w-16 h-16 text-indigo-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Ready to practice?</h3>
                    <p className="text-gray-600 mb-4">
                      Get randomized interview questions with instant AI feedback
                    </p>
                    <Button onClick={handleStartInterview} size="lg">
                      Start Interview Practice
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="p-4 bg-indigo-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">{currentQuestion.category}</Badge>
                        <Badge variant={
                          currentQuestion.difficulty === 'easy' ? 'default' :
                          currentQuestion.difficulty === 'medium' ? 'secondary' : 'destructive'
                        }>
                          {currentQuestion.difficulty}
                        </Badge>
                      </div>
                      <h3 className="text-lg font-semibold">{currentQuestion.question}</h3>
                    </div>
                    
                    <Textarea
                      placeholder="Type your answer here..."
                      value={interviewAnswer}
                      onChange={(e) => setInterviewAnswer(e.target.value)}
                      className="min-h-32"
                    />
                    
                    <div className="flex gap-2">
                      <Button 
                        onClick={handleAnalyzeAnswer}
                        disabled={!interviewAnswer.trim() || isAnalyzingAnswer}
                      >
                        {isAnalyzingAnswer ? 'Analyzing...' : 'Get AI Feedback'}
                      </Button>
                      <Button variant="outline" onClick={handleStartInterview}>
                        Next Question
                      </Button>
                    </div>
                    
                    {interviewFeedback && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <h4 className="font-semibold text-green-800 mb-2">AI Feedback:</h4>
                        <p className="text-green-700">{interviewFeedback}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* ATS Scanner Module */}
        {activeTab === 'scanner' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-600" />
                  ATS Resume Scanner
                </CardTitle>
                <CardDescription>
                  Check if your resume passes Applicant Tracking Systems
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Upload Section */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".txt,.doc,.docx,.pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                      />
                      <label htmlFor="file-upload">
                        <Button 
                          variant="outline" 
                          className="w-full cursor-pointer"
                          disabled={isUploading}
                          asChild
                        >
                          <span className="flex items-center justify-center gap-2">
                            <Upload className="w-4 h-4" />
                            {isUploading ? 'Processing...' : 'Upload Resume File'}
                          </span>
                        </Button>
                      </label>
                    </div>
                    <div className="text-sm text-gray-500">OR</div>
                    <div className="flex-1">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => {
                          setResumeText('');
                          setUploadedFileName('');
                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Paste Text
                      </Button>
                    </div>
                  </div>
                  
                  {uploadedFileName && (
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <File className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">{uploadedFileName}</span>
                        <Badge variant="secondary" className="text-xs">Uploaded</Badge>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClearUpload}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>

                {/* Text Input Section */}
                {!uploadedFileName && (
                  <div className="space-y-4">
                    <Textarea
                      placeholder="Paste your resume text here..."
                      value={resumeText}
                      onChange={(e) => setResumeText(e.target.value)}
                      className="min-h-40"
                    />
                  </div>
                )}
                
                <Button 
                  onClick={handleScanResume}
                  disabled={!resumeText.trim()}
                  className="w-full"
                >
                  <Target className="w-4 h-4 mr-2" />
                  Scan Resume
                </Button>
                
                {atsScore !== null && (
                  <div className="space-y-4">
                    <div className="text-center p-6 bg-gray-50 rounded-lg">
                      <div className={`text-4xl font-bold ${
                        atsScore >= 90 ? 'text-green-600' :
                        atsScore >= 80 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {atsScore}%
                      </div>
                      <div className="text-gray-600 mt-2">ATS Compatibility Score</div>
                      <div className="mt-3">
                        <Badge variant={
                          atsScore >= 90 ? 'default' :
                          atsScore >= 80 ? 'secondary' : 'destructive'
                        }>
                          {atsScore >= 90 ? 'Excellent' :
                           atsScore >= 80 ? 'Good' : 'Needs Improvement'}
                        </Badge>
                      </div>
                    </div>
                    
                    {atsSuggestions.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="font-semibold">Suggestions for Improvement:</h4>
                        {atsSuggestions.map((suggestion, index) => (
                          <div key={index} className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg">
                            <Star className="w-4 h-4 text-yellow-600 mt-0.5" />
                            <p className="text-sm text-gray-700">{suggestion}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Micro-Internships Module */}
        {activeTab === 'internships' && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Micro-Internships</h2>
              <p className="text-gray-600">Short-term projects to build your experience</p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mockInternships.map((internship) => (
                <Card key={internship.id} className="shadow-lg hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{internship.title}</CardTitle>
                    <CardDescription>{internship.company}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {internship.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="w-4 h-4" />
                        {internship.pay}
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {internship.skills.map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                    
                    <Button className="w-full">
                      Apply Now
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Analytics Module */}
        {activeTab === 'analytics' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-indigo-600" />
                  Your Analytics
                </CardTitle>
                <CardDescription>
                  Track your progress and engagement
                </CardDescription>
              </CardHeader>
              <CardContent>
                {analytics ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h4 className="font-semibold">Activity Metrics</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Page Loads:</span>
                          <span className="font-semibold">{analytics.page_load || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Transform Attempts:</span>
                          <span className="font-semibold">{analytics.transform_attempt || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Bullets Saved:</span>
                          <span className="font-semibold">{analytics.bullets_saved || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Interview Practices:</span>
                          <span className="font-semibold">{analytics.interview_started || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Resume Uploads:</span>
                          <span className="font-semibold">{analytics.resume_upload_success || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Resume Scans:</span>
                          <span className="font-semibold">{analytics.resume_scanned || 0}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <h4 className="font-semibold">Engagement Score</h4>
                      <div className="text-center p-6 bg-indigo-50 rounded-lg">
                        <div className="text-3xl font-bold text-indigo-600">
                          {Math.min(100, ((analytics.transform_attempt || 0) * 10) + ((analytics.interview_started || 0) * 15) + ((analytics.resume_upload_success || 0) * 20))}%
                        </div>
                        <div className="text-gray-600 mt-2">Overall Engagement</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No analytics data available yet
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}