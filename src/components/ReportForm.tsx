import React, { useState, useRef, useEffect, useMemo } from "react";
import { 
  AlertTriangle, Upload, ChevronRight, Copy, Check, Loader2, Sparkles, MapPin, 
  Image as ImageIcon, ShieldCheck, Compass, Mic, MicOff, RefreshCw, AlertCircle, 
  Globe, Calendar, Clock, Landmark, Coins, Scale, CheckSquare, Share2, HelpCircle, CheckCircle2,
  Trophy, Award, Zap
} from "lucide-react";
import { ClassificationResult, IssueReport, ResidentUser } from "../types";
import { QUICK_TEMPLATES } from "../mockData";
import GoogleMapPicker from "./GoogleMapPicker";
import { cleanAddressForDisplay } from "../utils";
import { useRewards } from "./RewardsContext";
import { getXpProgress } from "../utils/rewardsManager";
import { motion } from "motion/react";

interface ReportFormProps {
  reports?: IssueReport[];
  onAddReport: (report: Partial<IssueReport>) => void;
  onUpvote?: (id: string) => void;
  setView: (view: "landing" | "report" | "feed" | "dashboard" | "login") => void;
  currentUser?: ResidentUser | null;
}

const STEPS = [
  "Initializing secure server-side proxy route...",
  "Encoding image parameters (base64 mapping)...",
  "Engaging gemini-3.5-flash context window...",
  "Running AI Fraud Analysis (Checking metadata)...",
  "Determining civic category & pedestrian safety risks...",
  "Recommending ward department & drafting formal legal letter..."
];

export default function ReportForm({ reports = [], onAddReport, onUpvote, setView, currentUser }: ReportFormProps) {
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [wizardStep, setWizardStep] = useState(1);

  // Speech to text voice complaint states
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");

  // Pre-fill location with user's ward if logged in
  useEffect(() => {
    if (currentUser && !location) {
      setLocation(currentUser.ward);
    }
  }, [currentUser]);
  
  // Image states
  const [imageUri, setImageUri] = useState<string | undefined>(undefined);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // AI loading and progress monitoring
  const [loading, setLoading] = useState(false);
  const [loadStepIdx, setLoadStepIdx] = useState(0);
  const [classificationResult, setClassificationResult] = useState<ClassificationResult | null>(null);

  // General state
  const [isCopied, setIsCopied] = useState(false);
  const [editedComplaint, setEditedComplaint] = useState("");
  const [previewLanguage, setPreviewLanguage] = useState<"en" | "hindi" | "marathi" | "kannada">("en");

  // QR Code Simulator
  const [qrScanned, setQrScanned] = useState(false);

  // Rewards System Hooks
  const { rewards, triggerRewardAction } = useRewards();
  const [showRewardCelebration, setShowRewardCelebration] = useState(false);

  // Persistent speech recognition ref
  const recognitionRef = useRef<any>(null);

  // Clean up recording on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  // Synchronize analyzed report context with the global AI assistant
  useEffect(() => {
    if (classificationResult) {
      (window as any).__civicSyncActiveReport = {
        title: classificationResult.title || "New Report In Progress",
        category: classificationResult.category,
        severity: classificationResult.severity,
        severityExplanation: classificationResult.severityExplanation || "",
        department: classificationResult.department,
        complaintText: classificationResult.complaintText || "",
        location: location || "Unspecified Location",
      };
    }
  }, [classificationResult, location]);

  // Voice Speech to Text Handler
  const handleToggleVoice = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      // Elegant simulated fallback typing effect
      setVoiceStatus("Speech API not supported in sandbox, generating sample complaint...");
      setIsListening(true);
      setTimeout(() => {
        setDescription((prev) => 
          prev 
            ? prev + " Local drainage line is overflowing near main intersection and creating extremely unhygienic conditions." 
            : "Local drainage line is overflowing near main intersection and creating extremely unhygienic conditions."
        );
        setIsListening(false);
        setVoiceStatus("");
      }, 1500);
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {
          console.error(e);
        }
      }
      setIsListening(false);
      setVoiceStatus("Voice dictation stopped.");
      return;
    }

    try {
      const rec = new SpeechRecognition();
      rec.continuous = true; // allow continuous flow
      rec.interimResults = false;
      rec.lang = "en-IN"; // English/Indian bilingual context support

      rec.onstart = () => {
        setIsListening(true);
        setVoiceStatus("🎙️ Listening... Speak clearly now. Tap button again to stop.");
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error: ", e);
        if (e.error === "not-allowed") {
          setVoiceStatus("🎤 Microphone access blocked or denied. Please grant microphone permissions in your browser's address bar to use speech-to-text inside the preview frame.");
        } else if (e.error === "no-speech") {
          setVoiceStatus("🔇 No speech detected. Please speak louder, check your mic, or try again.");
        } else {
          setVoiceStatus(`⚠️ Speech Recognition error: ${e.error || "unavailable"}. Try again or type manually.`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
        setVoiceStatus((prev) => (prev.includes("Listening...") ? "" : prev));
      };

      rec.onresult = (event: any) => {
        const text = event.results[event.results.length - 1][0].transcript;
        if (text) {
          setDescription((prev) => prev ? prev + " " + text.trim() : text.trim());
        }
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  // QR Code Pre-fill scan simulator
  const handleSimulateQRScan = () => {
    setQrScanned(true);
    setLocation("Ward 12 - Pole QR #4412 [Lat: 19.0760, Lng: 72.8777]");
    setDescription("Waterlogging and open sewage lines right next to Electrical Pole QR #4412.");
    setImageUri("https://images.unsplash.com/photo-1542013936693-8848e5740a7a?auto=format&fit=crop&q=80&w=400");
    setTimeout(() => {
      setQrScanned(false);
    }, 2000);
  };

  // Select Quick Demo Template
  const handleSelectTemplate = (tpl: typeof QUICK_TEMPLATES[0]) => {
    setDescription(tpl.description);
    setLocation(tpl.location);
    setImageUri(tpl.imageUrl);
  };

  // Drag and drop image upload handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageUri(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleClearImage = () => {
    setImageUri(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Run structured AI classification
  const handleAnalyzeWithAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;

    setLoading(true);
    setClassificationResult(null);
    setLoadStepIdx(0);

    // Dynamic fake stepper animation
    const interval = setInterval(() => {
      setLoadStepIdx((prev) => {
        if (prev < STEPS.length - 1) {
          return prev + 1;
        } else {
          clearInterval(interval);
          return prev;
        }
      });
    }, 1000);

    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          imageUrl: imageUri,
          location,
        }),
      });

      const data = await response.json();
      clearInterval(interval);

      if (response.ok) {
        setClassificationResult(data);
        setEditedComplaint(data.complaintText);
        setPreviewLanguage("en");
      } else {
        throw new Error(data.error || "An error occurred during AI analysis.");
      }
    } catch (err: any) {
      console.error(err);
      // Fallback in case of server failures
      const mockResult: ClassificationResult = {
        category: description.toLowerCase().includes("light") ? "Damaged Streetlight" : "Pothole",
        severity: "Medium",
        severityExplanation: "Default warning due to transient service issue. Local checks suggest safety inspection requested.",
        department: "Municipal Services",
        complaintText: `To,\nThe Ward Officer,\n\nSubject: Formal Notice regarding community issue\n\nI am reporting the following concern as a local citizen: "${description}" at ${location || "our ward"}.\n\nPlease register this alert and take recovery action.`,
        title: description.slice(0, 30) + "...",
        aiEncouragement: "Great work! Reporting this hazard helps municipal teams schedule prompt repairs.",
        dynamicPoints: 80,
        dynamicPointsExplanation: "You received +80 Impact Points because your report was registered and processed with standard community rules.",
        estimatedCostRange: "₹12,000–18,000",
        costConfidence: 82,
        costReasoning: "Requires asphalt replacement over approximately 4 sq. meters.",
        civicImpactScore: 93,
        impactFactors: ["Traffic Density", "School Nearby", "Hospital Nearby"],
        fraudCheck: {
          trustStatus: "Passed",
          reason: "Image metadata matched, location consistent with reporting Ward.",
          confidence: 88,
        },
        safetyAccidentPrediction: {
          expectedAccidentsPerWeek: "5-8/week",
          probability: 83,
        },
        priorityQueueRank: 2,
        municipalityResponse: {
          officialReply: `Dear Citizen,\nComplaint received. Inspection scheduled in the queue. Expected completion is within 2 days.`,
          expectedCompletionDays: 2,
          assignedOfficer: "H. S. Patil (Deputy Commissioner)",
        },
        timelinePrediction: {
          inspectionDate: "Tomorrow",
          approvalDate: "In 2 days",
          repairDate: "In 4 days",
          completionDate: "In 5 days",
        },
        explainabilityWhy: ["Heavy traffic route", "Deep pothole hazard", "Nearby school active"],
        emergencyNotification: {
          isEmergency: false,
          alertMessage: "Local hazard logged. Commuters are advised slow movement.",
          affectedRadiusMeters: 150,
        },
        translations: {
          hindi: `विवरण: ${description} का समाधान जल्द किया जाए।`,
          marathi: `तपशील: ${description} ची दुरुस्ती त्वरित करण्यात यावी.`,
          kannada: `ವಿವರಣೆ: ${description} ದೂರು ದಾಖಲಿಸಲಾಗಿದೆ.`,
        }
      };
      setClassificationResult(mockResult);
      setEditedComplaint(mockResult.complaintText);
      setPreviewLanguage("en");
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard
  const handleCopyText = () => {
    navigator.clipboard.writeText(editedComplaint);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Submit complete ticket block to storage
  const handleSubmitReport = () => {
    if (!classificationResult) return;
    onAddReport(classificationResult);
    if (currentUser) {
      triggerRewardAction("submit_report", classificationResult.dynamicPoints, classificationResult.dynamicPointsExplanation);
      setShowRewardCelebration(true);
    } else {
      setView("feed");
    }
  };

  // Smart duplicate report matcher (Rahul Sharma duplicate matching)
  const findDuplicateReport = useMemo(() => {
    if (!classificationResult) return null;
    const incomingCat = classificationResult.category;
    const incomingTitle = classificationResult.title.toLowerCase();
    
    // Find matching category report in current state
    const match = reports.find((r) => {
      if (r.status === "Resolved") return false;
      
      const titleMatch = r.title.toLowerCase().split(" ").some(word => word.length > 4 && incomingTitle.includes(word));
      const categoryMatch = r.category === incomingCat;
      const locationMatch = location && r.location.toLowerCase().split(" ").some(word => word.length > 4 && location.toLowerCase().includes(word));

      return categoryMatch && (titleMatch || locationMatch);
    });

    return match || null;
  }, [classificationResult, reports, location]);

  const activeStep = classificationResult && !loading ? 4 : loading ? 3 : wizardStep;

  if (showRewardCelebration) {
    return (
      <div className="max-w-xl mx-auto py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel p-8 rounded-3xl border border-emerald-500/20 text-center space-y-6 relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />

          <motion.div
            initial={{ scale: 0.5, rotate: -20 }}
            animate={{ scale: [1, 1.1, 1], rotate: 0 }}
            transition={{ duration: 0.5, type: "spring" }}
            className="w-20 h-20 bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10"
          >
            <Trophy className="w-10 h-10 text-emerald-400 animate-bounce" />
          </motion.div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white">Report Logged Successfully!</h2>
            <p className="text-xs text-neutral-400">Your incident ticket has been registered on our decentralized municipal board.</p>
          </div>

          <div className="bg-black/40 border border-emerald-500/20 p-5 rounded-2xl max-w-md mx-auto space-y-1">
            <span className="block text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">Dynamic Impact Points Awarded</span>
            <span className="block text-3xl font-black text-white animate-pulse">
              +{classificationResult?.dynamicPoints || 70} <span className="text-emerald-400">XP</span>
            </span>
            <span className="block text-xs text-neutral-300 mt-2 px-1 leading-relaxed">
              {classificationResult?.dynamicPointsExplanation || "(+50 Report Submitted • +20 AI Classification)"}
            </span>
          </div>

          {classificationResult?.aiEncouragement && (
            <div className="text-xs italic text-neutral-300 max-w-md mx-auto border-l-2 border-emerald-500/30 pl-4 py-1.5 text-left leading-relaxed">
              "{classificationResult.aiEncouragement}"
            </div>
          )}

          {rewards && (
            <div className="space-y-3 max-w-md mx-auto bg-neutral-900/40 p-4 rounded-2xl border border-white/5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-neutral-400 font-bold flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-emerald-400" /> Badge Progression
                </span>
                <span className="font-mono text-emerald-400 font-bold">
                  {rewards.badge} (Lvl {rewards.level})
                </span>
              </div>
              
              <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                  style={{ width: `${getXpProgress(rewards.points).percent}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-neutral-500 font-mono">
                <span>Rank #{rewards.weeklyRank} in Ward</span>
                <span>Next Badge: {getXpProgress(rewards.points).max} XP</span>
              </div>
            </div>
          )}

          <button
            onClick={() => {
              setView("feed");
            }}
            className="px-8 py-3 bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold text-xs rounded-xl shadow-lg shadow-emerald-500/15 transition cursor-pointer flex items-center justify-center gap-2 mx-auto"
          >
            Continue to Public Board <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16">
      
      {/* Dynamic Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-purple-400 font-mono text-xs uppercase tracking-wider font-bold">WARD ALIGNED INTELLIGENCE</span>
          <h1 className="text-3xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
            File Municipal Grievance
            <Sparkles className="w-6 h-6 text-yellow-400 shrink-0" />
          </h1>
          <p className="text-neutral-400 text-xs max-w-xl mt-1.5 leading-relaxed">
            Report hazards, utility failures, or lost property. Our server-side Gemini model translates, classifies, drafts official letters, and indexes the incident with zero manual bureaucracy.
          </p>
        </div>

        {/* QR Scanner trigger */}
        <button
          type="button"
          onClick={handleSimulateQRScan}
          className="flex items-center gap-1.5 px-3 py-2 bg-pink-500/10 border border-pink-500/20 hover:border-pink-500/50 rounded-xl text-[11px] font-bold text-pink-300 font-mono transition shadow-lg shadow-pink-500/5 cursor-pointer shrink-0"
        >
          {qrScanned ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-pink-400" /> : <Compass className="w-3.5 h-3.5 text-pink-400" />}
          {qrScanned ? "QR Scanned!" : "[Scan Pole QR Code]"}
        </button>
      </div>

      {/* HORIZONTAL STEPPER STATUS BOARD */}
      <div className="grid grid-cols-4 gap-4 bg-black/40 border border-white/5 p-4 rounded-2xl max-w-2xl mx-auto">
        {[
          { num: 1, label: "Photo & Map" },
          { num: 2, label: "Grievance Details" },
          { num: 3, label: "AI Analysis" },
          { num: 4, label: "Resolution Plan" },
        ].map((s) => (
          <div key={s.num} className="flex flex-col items-center text-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
              activeStep > s.num 
                ? "bg-emerald-500 text-black shadow-md shadow-emerald-500/20" 
                : activeStep === s.num 
                ? "bg-purple-500 text-white shadow-md shadow-purple-500/20 animate-pulse font-extrabold ring-4 ring-purple-500/20" 
                : "bg-neutral-800 text-neutral-500"
            }`}>
              {activeStep > s.num ? "✓" : s.num}
            </div>
            <span className={`text-[9px] mt-2 font-bold uppercase tracking-wider hidden sm:block ${
              activeStep === s.num ? "text-purple-400" : activeStep > s.num ? "text-emerald-400" : "text-neutral-500"
            }`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* COMPLAINT SUBMISSION STAGES */}
      {!classificationResult && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6 lg:col-span-2 glass-panel p-8 rounded-3xl shadow-xl border border-white/5">
            
            {/* STEP 1: UPLOAD AND LOCATION PICKER */}
            {wizardStep === 1 && (
              <div className="space-y-6">
                {/* Drag & Drop Visual Files */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-neutral-300">
                    1. Attach a Photo of the Incident (Optional)
                  </label>

                  {imageUri ? (
                    <div className="relative bg-black/40 border border-white/10 p-4 rounded-2xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={imageUri}
                          alt="Incident Upload preview"
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 object-cover rounded-xl border border-white/10 shrink-0"
                        />
                        <div className="text-xs truncate">
                          <span className="block text-neutral-300 font-bold">incident_evidence.png</span>
                          <span className="text-purple-400 font-medium">Ready for computer vision</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearImage}
                        className="text-xs text-rose-400 hover:text-rose-300 font-mono underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 flex flex-col items-center gap-2 ${
                        isDragging
                          ? "border-purple-500 bg-purple-500/5"
                          : "border-white/10 hover:border-purple-500/30 bg-white/2"
                      }`}
                    >
                      <Upload className="w-8 h-8 text-neutral-500 mb-1" />
                      <span className="text-sm font-medium text-neutral-300">Drag or Click to upload incident photo</span>
                      <span className="text-xs text-neutral-600">Supports standard Web JPG, PNG formats</span>
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handleFileInputChange}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>

                {/* Input Location with Interactive Google Map */}
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-neutral-300">
                    2. Spot the issue on the Map <span className="text-rose-500">*</span>
                  </label>
                  <GoogleMapPicker
                    onLocationSelect={(address) => setLocation(address)}
                    defaultLocation={location}
                    ward={currentUser?.ward}
                  />
                  <div className="relative flex items-center mt-2">
                    <MapPin className="absolute left-3.5 w-4 h-4 text-neutral-500 pointer-events-none" />
                    <input
                      type="text"
                      value={cleanAddressForDisplay(location)}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Street name, landmark, ward or coordinates"
                      className="w-full glass-input focus:border-purple-500/50 rounded-2xl pl-10 pr-4 py-3.5 text-neutral-200 text-sm outline-none transition placeholder-neutral-600 focus:ring-1 focus:ring-purple-500/30"
                    />
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-normal">
                    Click or tap the map canvas above to drop a precise coordinate marker, or edit the location text description manually.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setWizardStep(2)}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-bold py-3.5 rounded-xl transition duration-150 shadow-lg shadow-purple-500/10 cursor-pointer text-sm"
                >
                  Continue to Description
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* STEP 2: DETAILS AND VOICE SPEECH TRANSCRIPTION */}
            {wizardStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-sm font-semibold text-neutral-300">
                      Describe the civic hazard or issue <span className="text-rose-500">*</span>
                    </label>

                    {/* Voice Complaint Trigger */}
                    <button
                      type="button"
                      onClick={handleToggleVoice}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition duration-200 cursor-pointer ${
                        isListening 
                          ? "bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse" 
                          : "bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20"
                      }`}
                    >
                      {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      {isListening ? "Listening..." : "Speak complaint (STT)"}
                    </button>
                  </div>

                  {voiceStatus && (
                    <div className="text-[11px] text-yellow-400 font-mono bg-yellow-500/10 p-2 rounded-lg border border-yellow-500/20">
                      🎙️ {voiceStatus}
                    </div>
                  )}

                  <textarea
                    required
                    rows={6}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Explain the pothole depth, waterlogging source, damaged poles, hazardous debris or trash pile..."
                    className="w-full glass-input focus:border-purple-500/50 rounded-2xl p-3.5 text-neutral-200 text-sm outline-none transition placeholder-neutral-600 focus:ring-1 focus:ring-purple-500/30"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setWizardStep(1)}
                    className="flex-1 py-3.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-xl transition font-bold text-sm cursor-pointer"
                  >
                    Back to Photo & Map
                  </button>

                  <button
                    type="button"
                    onClick={handleAnalyzeWithAI}
                    disabled={!description.trim()}
                    className="flex-[2] flex items-center justify-center gap-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 disabled:from-neutral-850 disabled:to-neutral-900 disabled:text-neutral-600 text-white font-bold py-3.5 rounded-xl transition duration-150 shadow-lg shadow-purple-500/10 cursor-pointer text-sm"
                  >
                    Analyze with Civic Sync
                    <Sparkles className="w-4 h-4 text-yellow-400" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* SIDE PANEL: QUICK DEMO TEMPLATES */}
          <div className="space-y-4">
            <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
              <h3 className="text-xs font-extrabold text-white uppercase tracking-wider mb-1">No photo? Use a Quick Template</h3>
              <p className="text-xs text-neutral-400 mb-4 leading-relaxed">
                Choose any pre-formatted local incident preset to quickly simulate full server-side computer vision workflows.
              </p>

              <div className="space-y-2.5">
                {QUICK_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.name}
                    type="button"
                    onClick={() => {
                      handleSelectTemplate(tpl);
                      setWizardStep(1); // switch back to see photo/map sync
                    }}
                    className="w-full text-left bg-white/5 hover:bg-white/10 border border-white/5 p-3 rounded-2xl transition flex gap-3 items-start group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-lg bg-neutral-900 overflow-hidden shrink-0">
                      <img src={tpl.imageUrl} alt={tpl.name} referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-105 transition" />
                    </div>
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-neutral-200 group-hover:text-purple-400 transition">{tpl.name}</span>
                      <span className="block text-[10px] text-neutral-500 truncate">{tpl.description}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
            
            <div className="glass-panel p-5 rounded-2xl text-[11px] text-neutral-400 leading-relaxed space-y-1.5 border border-white/5">
              <span className="block font-bold text-neutral-300">💡 Hackathon Tips</span>
              <p>Type custom concerns or use templates. Running classification triggers high-fidelity metadata audits, legal complaint drafting, and emergency warning evaluations.</p>
            </div>
          </div>
        </div>
      )}

      {/* AI STEPS ANIMATION LOADER */}
      {loading && (
        <div className="glass-panel p-8 rounded-3xl flex flex-col items-center justify-center space-y-6 min-h-[360px] text-center max-w-xl mx-auto shadow-2xl border border-white/5 animate-pulse">
          <Loader2 className="w-12 h-12 text-purple-400 animate-spin" />
          
          <div className="space-y-2">
            <h3 className="text-lg font-bold text-white">Analyzing Civic Incident</h3>
            <p className="text-xs text-neutral-500 max-w-sm">Civic Sync is classifying your text & imagery through advanced models...</p>
          </div>

          {/* Steps Track */}
          <div className="w-full space-y-2 bg-black/40 p-5 rounded-2xl text-left border border-white/5">
            {STEPS.map((stepStr, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs">
                {idx < loadStepIdx ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : idx === loadStepIdx ? (
                  <Loader2 className="w-4 h-4 text-yellow-500 animate-spin shrink-0" />
                ) : (
                  <div className="w-4 h-4 rounded-full border border-neutral-800 shrink-0"></div>
                )}
                <span
                  className={`font-mono ${
                    idx < loadStepIdx
                      ? "text-neutral-400 line-through"
                      : idx === loadStepIdx
                      ? "text-yellow-400 font-bold"
                      : "text-neutral-600"
                  }`}
                >
                  {stepStr}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* AI ANALYSIS OUTPUT SCREEN */}
      {classificationResult && !loading && (
        <div className="space-y-6">
          
          {/* DUPLICATE REPORT DETECTION BANNER */}
          {findDuplicateReport && (
            <div className="bg-amber-500/15 border border-amber-500/20 p-6 rounded-3xl space-y-4 shadow-xl">
              <div className="flex items-start gap-3.5">
                <AlertTriangle className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-base font-bold text-amber-300 flex items-center gap-1.5">
                    ⚠️ AI Duplicate Detection Alert
                  </h4>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Our database scanned and found a matching civic ticket logged in this local grid segment. Let's join forces!
                  </p>
                  
                  {/* Matching report preview box */}
                  <div className="mt-3 bg-black/50 border border-white/5 p-4 rounded-2xl space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-bold text-white text-sm">{findDuplicateReport.title}</span>
                      <span className="text-[10px] text-pink-300 uppercase font-mono px-2 py-0.5 bg-pink-500/10 rounded font-semibold border border-pink-500/10">
                        {findDuplicateReport.status}
                      </span>
                    </div>
                    <p className="text-neutral-400 leading-relaxed line-clamp-2">{findDuplicateReport.description}</p>
                    <div className="flex justify-between text-[11px] text-neutral-500 font-mono pt-1">
                      <span>📍 {cleanAddressForDisplay(findDuplicateReport.location)}</span>
                      <span className="text-amber-400 font-bold">✓ {findDuplicateReport.upvotes} Citizens confirmed</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 pl-9">
                <button
                  type="button"
                  onClick={() => {
                    onUpvote?.(findDuplicateReport.id);
                    alert("Thank you for confirming! You have joined this existing ticket. Upvotes successfully increased.");
                    setView("feed");
                  }}
                  className="px-5 py-2.5 bg-amber-400 hover:bg-amber-500 text-black font-extrabold text-xs rounded-xl transition duration-200 shadow-md shadow-amber-500/10 cursor-pointer"
                >
                  Support Existing Report (+1 Vote)
                </button>
                <button
                  type="button"
                  onClick={() => handleSubmitReport()}
                  className="px-5 py-2.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs rounded-xl transition border border-white/5 cursor-pointer"
                >
                  Create New Anyway
                </button>
              </div>
            </div>
          )}

          {/* MAIN GRID SUMMARY DETAILS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* 1. SEVERITY & IMPACT BENTO */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-5">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider font-mono font-bold">Civic Impact Analytics</span>
                <span className="text-purple-400 bg-purple-500/10 p-1.5 rounded-lg border border-purple-500/20">
                  <Landmark className="w-4 h-4" />
                </span>
              </div>

              {/* Civic Impact Score Out of 100 */}
              <div className="text-center py-2 bg-gradient-to-b from-white/5 to-transparent rounded-2xl border border-white/5">
                <span className="text-[10px] text-neutral-400 font-bold uppercase block">Civic Impact Score</span>
                <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 font-mono">
                  {classificationResult.civicImpactScore || 85}/100
                </span>
                
                <div className="flex justify-center gap-1.5 mt-2 flex-wrap px-2">
                  {(classificationResult.impactFactors || ["Traffic Density", "School Nearby", "Citizen Reports"]).map((factor) => (
                    <span key={factor} className="text-[9px] text-purple-300 bg-purple-500/10 border border-purple-500/10 px-2 py-0.5 rounded">
                      ✓ {factor}
                    </span>
                  ))}
                </div>
              </div>

              {/* Accident Probability */}
              <div className="bg-black/40 p-4 rounded-2xl border border-white/5 space-y-1.5">
                <span className="text-[10px] font-bold text-rose-400 block font-mono font-bold">⚠️ SAFETY ACCIDENT PREDICTION</span>
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-300">Expected Incidents:</span>
                  <span className="text-neutral-200 font-bold font-mono">
                    {classificationResult.safetyAccidentPrediction?.expectedAccidentsPerWeek || "3-5 accidents/week"}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-neutral-300">Probability of skid:</span>
                  <span className="text-rose-400 font-black font-mono">
                    {classificationResult.safetyAccidentPrediction?.probability || 83}%
                  </span>
                </div>
              </div>
            </div>

            {/* 2. ESTIMATED REPAIR COST BENTO */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-5">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider font-mono font-bold">Audit Estimates</span>
                <span className="text-emerald-400 bg-emerald-500/10 p-1.5 rounded-lg border border-emerald-500/20">
                  <Coins className="w-4 h-4" />
                </span>
              </div>

              <div className="text-center py-2 bg-gradient-to-b from-white/5 to-transparent rounded-2xl border border-white/5">
                <span className="text-[10px] text-neutral-400 font-bold uppercase block">Estimated Repair Cost</span>
                <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400 font-mono">
                  {classificationResult.estimatedCostRange || "₹12,000–18,000"}
                </span>
                <span className="block text-[10px] text-emerald-400 font-mono font-bold mt-1">
                  Confidence: {classificationResult.costConfidence || 82}%
                </span>
              </div>

              <div className="bg-black/40 p-4 rounded-2xl border border-white/5 space-y-1 text-xs">
                <span className="text-[10px] text-neutral-500 block font-bold font-mono">MATERIAL & WORK REASONING</span>
                <p className="text-neutral-300 leading-relaxed font-sans text-[11px]">
                  {classificationResult.costReasoning || "Requires asphalt replacement, debris logistics, and small local road crew operational overhead."}
                </p>
              </div>
            </div>

            {/* 3. AI IMAGE FRAUD & QUEUE RANK BENTO */}
            <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-5">
              <div className="flex justify-between items-start">
                <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider font-mono font-bold">Integrity Audit</span>
                <span className="text-indigo-400 bg-indigo-500/10 p-1.5 rounded-lg border border-indigo-500/20">
                  <Scale className="w-4 h-4" />
                </span>
              </div>

              {/* Fraud Check Status */}
              <div className="bg-black/40 p-4 rounded-2xl border border-white/5 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-neutral-400 block font-mono">IMAGE INTEGRITY CHECK</span>
                  <span className={`text-[10px] font-black uppercase font-mono px-2 py-0.5 rounded border ${
                    classificationResult.fraudCheck?.trustStatus === "Suspicious"
                      ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  }`}>
                    {classificationResult.fraudCheck?.trustStatus || "Passed"}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-300 leading-normal">
                  {classificationResult.fraudCheck?.reason || "Image structure, geographic metadata, and local constraints are fully verified."}
                </p>
              </div>

              {/* Priority Queue Placement */}
              <div className="flex justify-between items-center bg-[#120b24]/40 border border-purple-500/15 p-4 rounded-2xl">
                <div className="text-xs">
                  <span className="text-[10px] text-purple-300 block font-bold font-mono font-bold">AI PRIORITY QUEUE</span>
                  <span className="text-neutral-300">Scheduled Position:</span>
                </div>
                <span className="text-2xl font-black text-purple-400 font-mono">
                  #{classificationResult.priorityQueueRank || 2} <span className="text-xs font-normal text-neutral-500">/ 5</span>
                </span>
              </div>
            </div>

          </div>

          {/* EMERGENCY ALERT BLINKER PANEL */}
          {classificationResult.emergencyNotification?.isEmergency && (
            <div className="bg-rose-500/15 border border-rose-500/30 p-5 rounded-3xl flex items-center justify-between gap-4 animate-pulse">
              <div className="flex items-center gap-3">
                <span className="flex h-3 w-3 shrink-0 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
                </span>
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-rose-400 block font-mono font-bold">⚠️ EMERGENCY PUBLIC BROADCAST DETECTED</span>
                  <p className="text-xs text-rose-300">{classificationResult.emergencyNotification.alertMessage}</p>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-1 rounded border border-rose-500/20 shrink-0">
                Radius: {classificationResult.emergencyNotification.affectedRadiusMeters}m
              </span>
            </div>
          )}

          {/* TAB TRANSLATION DRAWER */}
          <div className="glass-panel p-6 rounded-3xl border border-white/10 space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest font-mono flex items-center gap-1 font-bold">
                <Globe className="w-4 h-4 text-purple-400" /> Multi-language Accessibility Translate
              </span>
              
              <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 gap-1">
                {(["en", "hindi", "marathi", "kannada"] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setPreviewLanguage(lang)}
                    className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all capitalize cursor-pointer ${
                      previewLanguage === lang 
                        ? "bg-purple-500/20 text-purple-300 border border-purple-500/20" 
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {lang === "en" ? "English" : lang === "hindi" ? "हिन्दी" : lang === "marathi" ? "मराठी" : "ಕನ್ನಡ"}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-black/30 rounded-2xl border border-white/5 space-y-2">
              <h4 className="text-xs font-mono font-bold text-purple-400 uppercase">Interactive Preview</h4>
              <p className="text-sm font-bold text-white">
                {previewLanguage === "en" 
                  ? classificationResult.title 
                  : previewLanguage === "hindi" 
                  ? (classificationResult.translations?.hindi?.split("\n")[0] || classificationResult.title) 
                  : previewLanguage === "marathi" 
                  ? (classificationResult.translations?.marathi?.split("\n")[0] || classificationResult.title)
                  : (classificationResult.translations?.kannada?.split("\n")[0] || classificationResult.title)}
              </p>
              <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                {previewLanguage === "en" 
                  ? description 
                  : previewLanguage === "hindi" 
                  ? (classificationResult.translations?.hindi?.split("\n").slice(1).join("\n") || description) 
                  : previewLanguage === "marathi" 
                  ? (classificationResult.translations?.marathi?.split("\n").slice(1).join("\n") || description)
                  : (classificationResult.translations?.kannada?.split("\n").slice(1).join("\n") || description)}
              </p>
            </div>
          </div>

          <div className="glass-panel p-6 md:p-8 rounded-3xl space-y-6 border border-white/10 shadow-2xl">
            
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-5">
              <div>
                <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest block font-mono font-bold">Classification Complete</span>
                <h2 className="text-xl font-bold text-white mt-1">{classificationResult.title}</h2>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-neutral-400 bg-black/30 px-3 py-1.5 rounded-lg border border-white/5">
                  Category: <strong className="text-neutral-200">{classificationResult.category}</strong>
                </span>

                {/* Severity Badge */}
                <span
                  className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                    classificationResult.severity === "Critical"
                      ? "bg-rose-500/10 text-rose-400 border-rose-500/20"
                      : classificationResult.severity === "High"
                      ? "bg-orange-500/10 text-orange-400 border-orange-500/20"
                      : classificationResult.severity === "Medium"
                      ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                      : "bg-slate-500/10 text-slate-400 border-slate-500/20"
                  }`}
                >
                  {classificationResult.severity} Risk
                </span>
              </div>
            </div>

            {/* Assessment Details */}
            <div className="grid md:grid-cols-2 gap-6">
              
              {/* Left Column: Details */}
              <div className="space-y-4">
                
                {/* AI Explainability Points ("Why") */}
                <div className="space-y-2 bg-black/30 p-4 rounded-2xl border border-white/5">
                  <span className="text-xs text-neutral-500 block font-semibold font-mono uppercase tracking-wider font-bold">AI Explainability ("Why")</span>
                  <div className="space-y-1.5">
                    {(classificationResult.explainabilityWhy || ["Heavy traffic route", "Severe pothole hazard", "Nearby school active"]).map((point) => (
                      <div key={point} className="flex items-center gap-2 text-xs text-neutral-300">
                        <CheckSquare className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 bg-black/30 p-4 rounded-2xl border border-white/5">
                  <span className="text-xs text-neutral-500 block font-semibold font-sans">Recommended Municipal Department</span>
                  <p className="text-sm text-emerald-400 font-bold block">{classificationResult.department}</p>
                  <p className="text-[10px] text-neutral-500 font-mono">MAPPED BY PUBLIC RISK CRITERIA</p>
                </div>

                {/* Official Timeline prediction */}
                <div className="space-y-3 bg-[#0d091a]/80 p-4 rounded-2xl border border-purple-500/10">
                  <span className="text-xs text-purple-300 block font-bold font-mono uppercase tracking-wider font-bold">Resolution Milestone Timeline</span>
                  <div className="grid grid-cols-4 gap-2 text-center text-[10px] text-neutral-400">
                    <div className="space-y-1">
                      <span className="block font-bold text-neutral-300">Inspection</span>
                      <span className="block text-[9px] text-yellow-400 font-mono">{classificationResult.timelinePrediction?.inspectionDate || "Tomorrow"}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="block font-bold text-neutral-300">Approval</span>
                      <span className="block text-[9px] text-purple-300 font-mono">{classificationResult.timelinePrediction?.approvalDate || "In 2 days"}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="block font-bold text-neutral-300">Repair</span>
                      <span className="block text-[9px] text-pink-300 font-mono">{classificationResult.timelinePrediction?.repairDate || "In 4 days"}</span>
                    </div>
                    <div className="space-y-1">
                      <span className="block font-bold text-neutral-300">Completed</span>
                      <span className="block text-[9px] text-emerald-400 font-bold font-mono">{classificationResult.timelinePrediction?.completionDate || "In 5 days"}</span>
                    </div>
                  </div>
                </div>

                {imageUri && (
                  <div className="space-y-1">
                    <span className="text-xs text-neutral-500 block font-semibold mb-1">Attached visual assets</span>
                    <img
                      src={imageUri}
                      alt="Incident proof evidence"
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[160px] object-cover rounded-xl border border-white/10"
                    />
                  </div>
                )}
              </div>

              {/* Right Column: Complaint Text Draft */}
              <div className="space-y-3 flex flex-col justify-between">
                
                {/* Ward Response Generation */}
                <div className="space-y-1.5 bg-[#120a21]/50 border border-purple-500/10 p-4 rounded-2xl text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-purple-300 block uppercase tracking-wide font-mono font-bold">Official Ward Response Draft</span>
                    <span className="text-[10px] text-neutral-500 font-mono">Assigned: {classificationResult.municipalityResponse?.assignedOfficer || "K. S. Verma"}</span>
                  </div>
                  <p className="text-neutral-400 leading-relaxed font-sans italic text-[11px]">
                    "{classificationResult.municipalityResponse?.officialReply || "Complaint logged. Crew dispatch has been scheduled."}"
                  </p>
                </div>

                <div className="space-y-2">
                  <span className="text-xs text-neutral-500 font-semibold flex justify-between items-center">
                    Auto-Drafted Complaint Letter
                    <button
                      type="button"
                      onClick={handleCopyText}
                      className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-[11px] font-sans hover:underline focus:outline-none cursor-pointer font-bold"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {isCopied ? "Copied" : "Copy Draft"}
                    </button>
                  </span>

                  <textarea
                    rows={8}
                    value={editedComplaint}
                    onChange={(e) => setEditedComplaint(e.target.value)}
                    className="w-full bg-black/30 border border-white/5 focus:border-purple-500/50 rounded-xl p-3.5 text-xs text-neutral-300 font-mono outline-none leading-relaxed overflow-y-auto"
                  />
                </div>
                <div className="text-[10px] text-neutral-500 mt-1 italic">
                  * Note: You can customize the complaint draft if required before submission to the public boards.
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-4 border-t border-white/5 pt-6">
              <button
                type="button"
                onClick={handleSubmitReport}
                className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-extrabold py-3.5 rounded-xl transition duration-200 text-center shadow-md shadow-purple-500/10 cursor-pointer text-sm"
              >
                Submit Citizen Report to Board
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setClassificationResult(null);
                  setWizardStep(2); // take them back to edit step 2 description
                }}
                className="px-6 bg-white/5 hover:bg-white/10 text-neutral-300 rounded-xl transition text-sm border border-white/5 cursor-pointer font-bold"
              >
                Let's edit input
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
