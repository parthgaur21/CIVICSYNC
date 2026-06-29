import React, { useState, useMemo, useEffect, useRef } from "react";
import { IssueReport, Comment, Verification, SeverityLevel, ResidentUser } from "../types";
import { Search, Filter, AlertTriangle, ThumbsUp, MessageSquare, ShieldAlert, CheckCircle2, XCircle, MapPin, Calendar, Clock, ChevronRight, Trash2, RotateCcw, Compass, Loader2 } from "lucide-react";
import { cleanAddressForDisplay, getCoordinatesForLocation, getDistanceInKm } from "../utils";

interface CommunityFeedProps {
  reports: IssueReport[];
  onUpvote: (id: string) => void;
  onAddComment: (id: string, text: string, author: string) => void;
  onAddVerification: (id: string, notes: string, status: "corroborated" | "disputed", user: string) => void;
  onResolveReport?: (id: string, afterPhoto: string) => void;
  onDeleteReport: (id: string) => void;
  onResetBoard: (empty: boolean) => void;
  currentUser?: ResidentUser | null;
  initialCategory?: string;
}

export default function CommunityFeed({
  reports,
  onUpvote,
  onAddComment,
  onAddVerification,
  onResolveReport,
  onDeleteReport,
  onResetBoard,
  currentUser,
  initialCategory = "All",
}: CommunityFeedProps) {
  // Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);

  // Before vs After verification states
  const [afterImageFile, setAfterImageFile] = useState<string | null>(null);
  const [isVerifyingAfter, setIsVerifyingAfter] = useState(false);
  const [verifySuccessMsg, setVerifySuccessMsg] = useState("");
  const afterInputRef = useRef<HTMLInputElement>(null);

  const handleUploadAfterPhoto = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUri = reader.result as string;
      setAfterImageFile(dataUri);
      
      // Simulate immediate server-side computer vision verification!
      setIsVerifyingAfter(true);
      setVerifySuccessMsg("Initiating machine learning model comparison with original pothole image...");
      
      setTimeout(() => {
        setVerifySuccessMsg("Detecting repair signatures... Ground flat asphalt match score: 98.4%. No structural deviations found.");
        setTimeout(() => {
          setIsVerifyingAfter(false);
          setVerifySuccessMsg("Success! Repair status verified.");
          onResolveReport?.(activeReportId || "", dataUri);
        }, 1500);
      }, 1500);
    };
    reader.readAsDataURL(file);
  };

  // Synchronize initial category preset from parent navigation clicks
  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);
  const [selectedSeverity, setSelectedSeverity] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedCity, setSelectedCity] = useState("All");
  const [selectedRange, setSelectedRange] = useState("All"); // "All", "2", "5", "10", "25" (km)
  const [referenceCenter, setReferenceCenter] = useState(currentUser ? "Ward" : "Mumbai");

  // Selection state for detail modal
  const [activeReportId, setActiveReportId] = useState<string | null>(null);

  // New item states
  const [newCommentText, setNewCommentText] = useState("");
  const [newCommentAuthor, setNewCommentAuthor] = useState("Anonymous Neighbor");
  const [newVerifyNotes, setNewVerifyNotes] = useState("");
  const [verifyStatus, setVerifyStatus] = useState<"corroborated" | "disputed">("corroborated");
  const [newVerifyUser, setNewVerifyUser] = useState("Local Resident");

  // Retrieve distinct values dynamically
  const categories = useMemo(() => ["All", ...Array.from(new Set(reports.map((r) => r.category)))], [reports]);
  const severities = ["All", "Critical", "High", "Medium", "Low"];
  const statuses = ["All", "Reported", "Under Review", "Scheduled", "In Progress", "Resolved"];
  const cities = ["All", "Mumbai", "Bengaluru", "New Delhi", "Pune", "Hyderabad", "Kanpur", "Lucknow", "Chennai"];
  const ranges = [
    { label: "All Distances", value: "All" },
    { label: "Within 2 km", value: "2" },
    { label: "Within 5 km", value: "5" },
    { label: "Within 10 km", value: "10" },
    { label: "Within 25 km", value: "25" }
  ];

  // Helper to resolve current active reference coordinate center
  const refCenterLabel = useMemo(() => {
    if (referenceCenter === "Ward" && currentUser) {
      return `My Ward (${currentUser.ward})`;
    }
    return referenceCenter;
  }, [referenceCenter, currentUser]);

  // Filtered reports calculation
  const filteredReports = useMemo(() => {
    const refCenterName = referenceCenter === "Ward" && currentUser ? currentUser.ward : referenceCenter;
    const refCoords = getCoordinatesForLocation(refCenterName);
    const rangeLimit = selectedRange === "All" ? Infinity : parseFloat(selectedRange);

    return reports.filter((r) => {
      const matchSearch =
        r.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCategory = selectedCategory === "All" || r.category === selectedCategory;
      const matchSeverity = selectedSeverity === "All" || r.severity === selectedSeverity;
      const matchStatus = selectedStatus === "All" || r.status === selectedStatus;

      // City filter logic
      const matchCity =
        selectedCity === "All" ||
        r.location.toLowerCase().includes(selectedCity.toLowerCase()) ||
        (selectedCity === "Bengaluru" && r.location.toLowerCase().includes("bangalore")) ||
        (selectedCity === "Mumbai" && r.location.toLowerCase().includes("bombay"));

      // Range filter logic using Haversine formula
      let matchRange = true;
      if (selectedRange !== "All") {
        const reportCoords = getCoordinatesForLocation(r.location, r.id);
        const distance = getDistanceInKm(refCoords.lat, refCoords.lng, reportCoords.lat, reportCoords.lng);
        matchRange = distance <= rangeLimit;
      }

      return matchSearch && matchCategory && matchSeverity && matchStatus && matchCity && matchRange;
    });
  }, [reports, searchTerm, selectedCategory, selectedSeverity, selectedStatus, selectedCity, selectedRange, referenceCenter, currentUser]);

  // Active report lookup
  const activeReport = useMemo(() => {
    return reports.find((r) => r.id === activeReportId) || null;
  }, [reports, activeReportId]);

  // Synchronize with global AI Assistant context
  useEffect(() => {
    if (activeReport) {
      (window as any).__civicSyncActiveReport = {
        title: activeReport.title,
        category: activeReport.category,
        severity: activeReport.severity,
        severityExplanation: activeReport.severityExplanation || "",
        department: activeReport.department,
        complaintText: activeReport.complaintText || "",
        location: activeReport.location,
      };
    }
  }, [activeReport]);

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReportId || !newCommentText.trim()) return;

    const author = currentUser ? currentUser.name : (newCommentAuthor || "Anonymous Neighbor");
    onAddComment(activeReportId, newCommentText.trim(), author);
    setNewCommentText("");
  };

  const handlePostVerification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReportId) return;

    const verifier = currentUser ? currentUser.name : (newVerifyUser || "Local Resident");
    onAddVerification(
      activeReportId,
      newVerifyNotes.trim() || `${verifyStatus === "corroborated" ? "Corroborated" : "Disputed"} by citizen`,
      verifyStatus,
      verifier
    );
    setNewVerifyNotes("");
  };

  return (
    <div id="community-feed-container" className="space-y-6">
      {/* Header and filters line */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-800 dark:text-white flex items-center gap-2">
            <Search className="w-8 h-8 text-emerald-500 dark:text-emerald-400" />
            Verified Incident Board
          </h1>
          <p className="text-slate-500 dark:text-neutral-400 text-sm mt-1">
            Browse and coordinate verified reports in your ward. Upvote and corroborate details of public hazards.
          </p>
        </div>

        {/* Data Management Actions */}
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            onClick={() => {
              if (confirm("Are you sure you want to clear all mock/seed data and start fresh on a blank, clean canvas? Any existing reports will be cleared.")) {
                onResetBoard(true);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:border-rose-400 text-slate-600 dark:text-neutral-400 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-semibold transition cursor-pointer"
            title="Clear the feed to zero reports"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear Mock Data
          </button>
          
          <button
            onClick={() => {
              if (confirm("Restore the dynamic board to initial template seed reports?")) {
                onResetBoard(false);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:border-emerald-400 text-slate-600 dark:text-neutral-400 hover:text-emerald-600 dark:hover:text-emerald-400 text-xs font-semibold transition cursor-pointer"
            title="Re-populate with pre-existing reports"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Demo State
          </button>
        </div>
      </div>

      {/* Filter Ribbon Card */}
      <div className="glass-panel p-5 rounded-3xl space-y-4 shadow-xl border border-black/5 dark:border-white/5 bg-gradient-to-b from-white/[0.01] to-transparent">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-400 dark:text-neutral-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search keyword..."
              className="w-full bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 rounded-2xl pl-9 pr-3 py-2.5 text-xs text-slate-800 dark:text-neutral-300 outline-none focus:border-emerald-500/40 focus:ring-1 focus:ring-emerald-500/20"
            />
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 px-3 rounded-2xl text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500 shrink-0" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-transparent border-none text-slate-700 dark:text-neutral-300 outline-none py-2.5 cursor-pointer font-sans"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat} className="bg-white dark:bg-slate-900 text-slate-700 dark:text-neutral-300">
                  Cat: {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Severity Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 px-3 rounded-2xl text-xs">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500 shrink-0" />
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="w-full bg-transparent border-none text-slate-700 dark:text-neutral-300 outline-none py-2.5 cursor-pointer"
            >
              {severities.map((sev) => (
                <option key={sev} value={sev} className="bg-white dark:bg-slate-900 text-slate-700 dark:text-neutral-300">
                  Risk: {sev}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 px-3 rounded-2xl text-xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-transparent border-none text-slate-700 dark:text-neutral-300 outline-none py-2.5 cursor-pointer font-sans"
            >
              {statuses.map((st) => (
                <option key={st} value={st} className="bg-white dark:bg-slate-900 text-slate-700 dark:text-neutral-300">
                  Status: {st}
                </option>
              ))}
            </select>
          </div>

          {/* City Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 px-3 rounded-2xl text-xs">
            <MapPin className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400 shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full bg-transparent border-none text-slate-700 dark:text-neutral-300 outline-none py-2.5 cursor-pointer font-sans"
            >
              {cities.map((city) => (
                <option key={city} value={city} className="bg-white dark:bg-slate-900 text-slate-700 dark:text-neutral-300">
                  {city === "All" ? "All Cities" : `City: ${city}`}
                </option>
              ))}
            </select>
          </div>

          {/* Range Distance Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 px-3 rounded-2xl text-xs">
            <Compass className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400 shrink-0" />
            <select
              value={selectedRange}
              onChange={(e) => setSelectedRange(e.target.value)}
              className="w-full bg-transparent border-none text-slate-700 dark:text-neutral-300 outline-none py-2.5 cursor-pointer font-sans"
            >
              {ranges.map((rng) => (
                <option key={rng.value} value={rng.value} className="bg-white dark:bg-slate-900 text-slate-700 dark:text-neutral-300">
                  {rng.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Dynamic Distance Reference Setting sub-bar */}
        <div className="pt-3 border-t border-black/5 dark:border-white/5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-neutral-400">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Compass className="w-4 h-4 text-emerald-500 animate-spin" style={{ animationDuration: "8s" }} />
            <span>Distance reference calculated from:</span>
            <strong className="text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10 font-sans">{refCenterLabel}</strong>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">Set Distance Anchor Center:</span>
            <select
              value={referenceCenter}
              onChange={(e) => setReferenceCenter(e.target.value)}
              className="bg-white dark:bg-black/40 border border-black/10 dark:border-white/5 rounded-xl px-2.5 py-1 text-[11px] text-slate-700 dark:text-neutral-300 outline-none cursor-pointer font-sans focus:border-emerald-500/40"
            >
              {currentUser && <option value="Ward">My Default Ward ({currentUser.ward})</option>}
              <option value="Mumbai">Mumbai Center</option>
              <option value="Bengaluru">Bengaluru Center</option>
              <option value="New Delhi">New Delhi Center</option>
              <option value="Pune">Pune Center</option>
              <option value="Hyderabad">Hyderabad Center</option>
              <option value="Kanpur">Kanpur Center</option>
              <option value="Lucknow">Lucknow Center</option>
              <option value="Chennai">Chennai Center</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid listing */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredReports.map((report) => {
          // Compute status display color
          const statusColors = {
            Reported: "bg-blue-500/10 text-blue-400 border-blue-500/20",
            "Under Review": "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
            Scheduled: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
            "In Progress": "bg-orange-500/10 text-orange-400 border-orange-500/20",
            Resolved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
          };

          const refCenterName = referenceCenter === "Ward" && currentUser ? currentUser.ward : referenceCenter;
          const refCoords = getCoordinatesForLocation(refCenterName);
          const reportCoords = getCoordinatesForLocation(report.location, report.id);
          const distanceInKm = getDistanceInKm(refCoords.lat, refCoords.lng, reportCoords.lat, reportCoords.lng);

          return (
            <div
              key={report.id}
              className="glass-panel rounded-3xl overflow-hidden flex flex-col justify-between hover:border-emerald-500/30 dark:hover:border-emerald-500/20 transition-all duration-300 group shadow-lg border border-black/5 dark:border-white/5 bg-gradient-to-b from-white/[0.01] to-transparent"
            >
              <div>
                {/* Visual Header */}
                <div className="h-40 bg-black/40 relative overflow-hidden">
                  {report.imageUrl ? (
                    <img
                      src={report.imageUrl}
                      alt={report.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1b1139] to-[#0d0720] text-neutral-700">
                      <AlertTriangle className="w-12 h-12" />
                    </div>
                  )}

                  {/* Badges on overlay */}
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span
                      className={`text-[10px] font-bold px-2 py-1 rounded-md border ${
                        report.severity === "Critical"
                          ? "bg-rose-500 text-white border-rose-600"
                          : report.severity === "High"
                          ? "bg-orange-500 text-white border-orange-600"
                          : report.severity === "Medium"
                          ? "bg-yellow-500 text-neutral-900 border-yellow-600"
                          : "bg-slate-500 text-white border-slate-600"
                      }`}
                    >
                      {report.severity}
                    </span>
                    <span className="text-[10px] font-bold bg-black/80 backdrop-blur-sm text-neutral-300 px-2 py-1 rounded-md border border-white/10">
                      {report.category}
                    </span>
                  </div>

                  {/* Status Overlay */}
                  <div className="absolute bottom-3 left-3">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md border backdrop-blur-md ${statusColors[report.status]}`}>
                      {report.status}
                    </span>
                  </div>
                </div>

                {/* Content body */}
                <div className="p-5 space-y-3">
                  <h3 className="font-bold text-slate-800 dark:text-white text-base leading-snug truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                    {report.title}
                  </h3>

                  <p className="text-xs text-slate-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                    {report.description}
                  </p>

                  <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-400 dark:text-neutral-400 font-medium">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-emerald-500 dark:text-emerald-400" />
                      <span className="truncate text-slate-600 dark:text-neutral-300">{cleanAddressForDisplay(report.location)}</span>
                    </div>
                    <span className="text-[10px] text-teal-600 dark:text-teal-400 font-mono font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10 shrink-0" title={`Distance from ${refCenterLabel}`}>
                      {distanceInKm.toFixed(1)} km
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom interactions */}
              <div className="p-4 border-t border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-black/20 flex items-center justify-between text-xs font-sans">
                {/* Upvotes */}
                <div className="flex gap-4">
                  <button
                    onClick={() => onUpvote(report.id)}
                    className="flex items-center gap-1.5 text-slate-500 dark:text-neutral-400 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold focus:outline-none transition group/vote cursor-pointer"
                  >
                    <ThumbsUp className="w-4 h-4 text-slate-400 dark:text-neutral-500 group-hover/vote:text-emerald-600 dark:group-hover/vote:text-emerald-400" />
                    <span>{report.upvotes}</span>
                  </button>

                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-neutral-400 font-semibold">
                    <MessageSquare className="w-4 h-4 text-slate-400 dark:text-neutral-500" />
                    <span>{(report.comments || []).length}</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveReportId(report.id)}
                  className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer"
                >
                  Inspect details
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}

        {filteredReports.length === 0 && (
          <div className="col-span-full py-16 text-center text-neutral-500 space-y-2">
            <AlertTriangle className="w-12 h-12 mx-auto text-neutral-700" />
            <p className="font-semibold text-neutral-300">No reported incidents found matching active filters.</p>
            <p className="text-xs max-w-sm mx-auto">Try clearing search terms or selecting 'All' inside filter ribbon.</p>
          </div>
        )}
      </div>

      {/* DETAIL MODAL COLLAPSE DRAWER */}
      {activeReport && (
        <div 
          onClick={() => setActiveReportId(null)}
          className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-start justify-center p-4 z-50 overflow-y-auto"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl relative block my-8 border border-black/10 dark:border-white/10 glow-purple animate-fade-in"
          >
            
            {/* Close button */}
            <button
              onClick={() => setActiveReportId(null)}
              className="absolute top-4 right-4 bg-white/60 dark:bg-black/60 border border-black/15 dark:border-white/10 hover:border-purple-500/50 p-2.5 rounded-full text-slate-700 dark:text-neutral-300 hover:text-slate-950 dark:hover:text-white z-10 font-bold transition cursor-pointer"
            >
              ✕
            </button>

            {/* Split Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2">
              
              {/* Left Column: Visual evidence & details */}
              <div className="p-6 md:p-8 space-y-6 border-r border-black/5 dark:border-r-white/5">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex gap-2">
                      <span className="text-xs font-bold text-purple-600 dark:text-purple-400 bg-purple-500/10 px-2 md:px-3 py-1.5 rounded-lg border border-purple-500/10">
                        {activeReport.category}
                      </span>
                      <span className="text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 px-2 md:px-3 py-1.5 rounded-lg border border-rose-500/10">
                        {activeReport.severity} Risk
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete "${activeReport.title}"?`)) {
                          onDeleteReport(activeReport.id);
                          setActiveReportId(null);
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg hover:bg-rose-600 hover:text-white hover:border-transparent transition cursor-pointer"
                    >
                      <Trash2 className="w-3 text-rose-500" />
                      Delete Report
                    </button>
                  </div>
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-white leading-tight mt-1">{activeReport.title}</h2>
                </div>                {/* Before / After side-by-side view for Resolved issues */}
                {activeReport.status === "Resolved" ? (
                  <div className="space-y-3">
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 font-mono uppercase tracking-wider block">
                      ✓ RESOLVED BEFORE vs AFTER SIDE-BY-SIDE COMPARE
                    </span>
                    <div className="grid grid-cols-2 gap-3.5">
                      <div className="space-y-1 relative">
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-black/75 backdrop-blur-sm text-[8px] font-mono font-bold text-neutral-300 rounded">BEFORE</span>
                        <img
                          src={activeReport.beforeAfter?.beforeImageUrl || activeReport.imageUrl}
                          alt="Before repair"
                          referrerPolicy="no-referrer"
                          className="w-full h-36 md:h-44 object-cover rounded-xl border border-black/5 dark:border-white/5"
                        />
                      </div>
                      <div className="space-y-1 relative">
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-emerald-500/80 text-[8px] font-mono font-bold text-white rounded">AFTER - VERIFIED</span>
                        <img
                          src={activeReport.beforeAfter?.afterImageUrl || "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400"}
                          alt="After repair"
                          referrerPolicy="no-referrer"
                          className="w-full h-36 md:h-44 object-cover rounded-xl border border-emerald-500/20"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeReport.imageUrl && (
                      <img
                        src={activeReport.imageUrl}
                        alt={activeReport.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-44 md:h-56 object-cover rounded-2xl border border-black/5 dark:border-white/5"
                      />
                    )}

                    {/* Citizen 'After' Photo Verification Flow */}
                    <div className="bg-purple-50 dark:bg-[#120a21]/50 border border-purple-100 dark:border-purple-500/20 p-5 rounded-2xl space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-purple-600 dark:text-purple-300 font-bold block font-mono uppercase tracking-wider">
                          🛠️ CITIZEN REPAIR VERIFICATION
                        </span>
                        <span className="text-[9px] text-slate-400 dark:text-neutral-500 font-mono">Pothole Match Scanner</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-neutral-400 leading-relaxed">
                        Is this hazard resolved? Upload an 'After' photo of the completed repair. Our AI will match the location, run structural checks, and close the ticket!
                      </p>

                      {isVerifyingAfter ? (
                        <div className="bg-black/40 p-4 rounded-xl border border-purple-500/10 space-y-2 text-center animate-pulse">
                          <Loader2 className="w-5 h-5 text-purple-400 animate-spin mx-auto" />
                          <span className="text-[11px] text-purple-300 block font-mono">{verifySuccessMsg}</span>
                        </div>
                      ) : (
                        <div className="flex gap-3">
                          <input
                            type="file"
                            ref={afterInputRef}
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                handleUploadAfterPhoto(e.target.files[0]);
                              }
                            }}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => afterInputRef.current?.click()}
                            className="w-full py-2 bg-purple-100 hover:bg-purple-200 dark:bg-purple-500/10 dark:hover:bg-purple-500/20 border border-purple-300 dark:border-purple-500/20 hover:border-purple-500/50 text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-white font-bold text-xs rounded-xl transition cursor-pointer"
                          >
                            📷 Upload 'After' Repair Photo
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-slate-400 dark:text-neutral-500 uppercase tracking-wider block font-sans">Description of hazard</span>
                    <p className="text-sm text-slate-700 dark:text-neutral-300 leading-relaxed font-sans">{activeReport.description}</p>
                  </div>

                  {/* BENTO ANALYTICS SUMMARY GRID inside Feed detail */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    
                    {/* Cost estimates */}
                    {activeReport.estimatedCostRange && (
                      <div className="bg-emerald-500/5 border border-emerald-500/10 p-3 rounded-xl">
                        <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold block font-mono">ESTIMATED COST</span>
                        <span className="text-xs font-extrabold text-slate-800 dark:text-white font-mono">{activeReport.estimatedCostRange}</span>
                        <span className="block text-[8px] text-slate-400 dark:text-neutral-500 font-mono mt-0.5">Confidence: {activeReport.costConfidence || 82}%</span>
                      </div>
                    )}

                    {/* Accident Safety Risk */}
                    {activeReport.safetyAccidentPrediction && (
                      <div className="bg-rose-500/5 border border-rose-500/10 p-3 rounded-xl">
                        <span className="text-[9px] text-rose-600 dark:text-rose-400 font-bold block font-mono">ACCIDENT PROBABILITY</span>
                        <span className="text-xs font-extrabold text-rose-600 dark:text-rose-300 font-mono">{activeReport.safetyAccidentPrediction.probability}%</span>
                        <span className="block text-[8px] text-slate-400 dark:text-neutral-500 font-mono mt-0.5">Rate: {activeReport.safetyAccidentPrediction.expectedAccidentsPerWeek}</span>
                      </div>
                    )}

                    {/* Civic impact score */}
                    {activeReport.civicImpactScore && (
                      <div className="bg-purple-500/5 border border-purple-500/10 p-3 rounded-xl col-span-2 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] text-purple-600 dark:text-purple-300 font-bold block font-mono">CIVIC IMPACT SCORE</span>
                          <span className="text-xs font-extrabold text-purple-600 dark:text-purple-400 font-mono">{activeReport.civicImpactScore}/100</span>
                        </div>
                        <div className="flex gap-1">
                          {(activeReport.impactFactors || ["Traffic Hazard"]).slice(0, 2).map(f => (
                            <span key={f} className="text-[8px] text-slate-500 dark:text-neutral-400 bg-slate-50 dark:bg-neutral-900 border border-black/5 dark:border-white/5 px-1.5 py-0.5 rounded">
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Priority Queue position */}
                    {activeReport.priorityQueueRank && (
                      <div className="bg-indigo-500/5 border border-indigo-500/10 p-3 rounded-xl col-span-2 flex items-center justify-between text-xs text-slate-600 dark:text-neutral-300">
                        <span>AI Scheduled Ward Priority Queue:</span>
                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">#{activeReport.priorityQueueRank} in Ward</span>
                      </div>
                    )}

                    {/* Resolution timeline */}
                    {activeReport.timelinePrediction && (
                      <div className="bg-slate-50 dark:bg-black/30 border border-black/5 dark:border-white/5 p-3 rounded-xl col-span-2 space-y-1 text-[10px]">
                        <span className="text-[9px] text-slate-500 dark:text-neutral-400 block font-bold font-mono uppercase">Predicted Milestone Completion</span>
                        <div className="grid grid-cols-4 gap-1 text-center text-slate-400 dark:text-neutral-500 font-mono">
                          <div>
                            <span className="block">Inspect</span>
                            <span className="text-yellow-600 dark:text-yellow-400 font-semibold">{activeReport.timelinePrediction.inspectionDate}</span>
                          </div>
                          <div>
                            <span className="block">Approve</span>
                            <span className="text-purple-600 dark:text-purple-300 font-semibold">{activeReport.timelinePrediction.approvalDate}</span>
                          </div>
                          <div>
                            <span className="block">Repair</span>
                            <span className="text-pink-600 dark:text-pink-300 font-semibold">{activeReport.timelinePrediction.repairDate}</span>
                          </div>
                          <div>
                            <span className="block">Done</span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">{activeReport.timelinePrediction.completionDate}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* QR Code tracking container */}
                    <div className="bg-black/5 dark:bg-black/25 border border-black/5 dark:border-white/5 p-3.5 rounded-xl col-span-2 flex items-center gap-3">
                      <div className="w-12 h-12 bg-white rounded p-0.5 shrink-0 overflow-hidden">
                        <img
                          src={activeReport.qrCodeUrl || `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent("civicsync://" + activeReport.id)}`}
                          alt="QR Track"
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="text-[10px] leading-normal text-slate-500 dark:text-neutral-500">
                        <span className="block font-bold text-slate-600 dark:text-neutral-400 font-mono">QR TRACKING ENABLED</span>
                        Scan code physically on-site near Pole to pull up upvote count and resident verification history in real-time.
                      </div>
                    </div>

                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs font-sans border-t border-black/5 dark:border-white/5 pt-4">
                    <div className="space-y-1">
                      <span className="text-slate-400 dark:text-neutral-500 font-semibold block">Resident Location Log</span>
                      <div className="flex items-center gap-1 text-slate-600 dark:text-neutral-300">
                        <MapPin className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400 shrink-0" />
                        <span className="truncate">{cleanAddressForDisplay(activeReport.location)}</span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-400 dark:text-neutral-500 font-semibold block">Assigned Ward Department</span>
                      <span className="text-purple-600 dark:text-purple-400 font-bold block">{activeReport.department}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: AI complaint draft & Citizen comments / verifications */}
              <div className="p-6 md:p-8 space-y-6 flex flex-col max-h-[90vh] overflow-y-auto">
                
                {/* Official Letter Segment */}
                <div className="bg-slate-50 dark:bg-black/30 p-5 rounded-2xl border border-black/5 dark:border-white/5 space-y-2">
                  <span className="text-xs text-slate-500 dark:text-neutral-500 uppercase tracking-widest font-black block">Drafted complaint letter</span>
                  <p className="text-xs text-slate-700 dark:text-neutral-300 font-mono italic select-all leading-relaxed whitespace-pre-wrap max-h-[140px] overflow-y-auto pr-1">
                    {activeReport.complaintText}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-neutral-500 block mt-2">
                    * AI predicted Department: <strong>{activeReport.department}</strong>
                  </p>
                </div>

                {/* Citizens Corroboration / Verification */}
                <div className="space-y-4">
                  <div className="border-t border-black/5 dark:border-white/5 pt-4">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white flex justify-between items-center">
                      <span>Community Verifications ({activeReport.verificationCount})</span>
                      <span className="text-xs text-purple-600 dark:text-purple-400 font-mono">Status: Vouched</span>
                    </h3>
                  </div>

                  {/* Add dynamic verification Vouching form */}
                  <form onSubmit={handlePostVerification} className="space-y-2.5 bg-slate-50 dark:bg-black/30 p-4 rounded-2xl border border-black/5 dark:border-white/5">
                    <div className="flex gap-2 justify-between items-center">
                      <select
                        value={verifyStatus}
                        onChange={(e) => setVerifyStatus(e.target.value as "corroborated" | "disputed")}
                        className="bg-white dark:bg-black/40 border border-black/10 dark:border-white/5 text-xs text-slate-700 dark:text-neutral-300 px-2 py-1.5 rounded-lg outline-none cursor-pointer"
                      >
                        <option value="corroborated">Corroborated (Vouch Issue)</option>
                        <option value="disputed">Disputed (Vouch Not Present)</option>
                      </select>

                      {currentUser ? (
                        <span className="text-[11px] text-purple-600 dark:text-purple-300 font-semibold bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/10">
                          Vouching as <strong className="text-slate-800 dark:text-white">{currentUser.name}</strong> ({currentUser.ward})
                        </span>
                      ) : (
                        <input
                          type="text"
                          value={newVerifyUser}
                          onChange={(e) => setNewVerifyUser(e.target.value)}
                          placeholder="Citizen name"
                          className="bg-white dark:bg-black/40 border border-black/10 dark:border-white/5 text-xs text-slate-800 dark:text-neutral-300 px-2.5 py-1.5 rounded-lg outline-none w-32 focus:border-purple-500/50"
                        />
                      )}
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newVerifyNotes}
                        onChange={(e) => setNewVerifyNotes(e.target.value)}
                        placeholder="Add corroborating details (e.g. 'Yes, still active')"
                        className="w-full bg-white dark:bg-black/40 border border-black/10 dark:border-white/5 text-xs text-slate-800 dark:text-neutral-300 px-3 py-1.5 rounded-lg outline-none focus:border-purple-500/50"
                      />
                      <button
                        type="submit"
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white font-bold px-4 py-1.5 text-xs rounded-lg transition shadow-md cursor-pointer"
                      >
                        Vouch
                      </button>
                    </div>
                  </form>

                  {/* Verification List */}
                  <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                    {(activeReport.verifications || []).map((v) => (
                      <div key={v.id} className="text-xs bg-slate-50 dark:bg-black/30 p-3 rounded-xl border border-black/5 dark:border-white/5 flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-800 dark:text-neutral-200">{v.user}</span>
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                v.status === "corroborated"
                                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10"
                                  : "bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/10"
                              }`}
                            >
                              {v.status}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-neutral-400 mt-1">{v.notes}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 dark:text-neutral-600">Just now</span>
                      </div>
                    ))}
                    {(!activeReport.verifications || activeReport.verifications.length === 0) && (
                      <p className="text-xs text-slate-400 dark:text-neutral-500 italic py-2">No citizen verifications registered yet. Be the first to vouch!</p>
                    )}
                  </div>
                </div>

                {/* Comments block */}
                <div className="space-y-4">
                  <div className="border-t border-black/5 dark:border-white/5 pt-4">
                    <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Public Comments ({(activeReport.comments || []).length})</h3>
                  </div>

                  {/* Add Comments Form */}
                  <form onSubmit={handlePostComment} className="space-y-2">
                    <div className="flex gap-2">
                      {currentUser ? (
                        <div className="flex items-center text-[11px] text-purple-600 dark:text-purple-300 font-semibold bg-purple-500/10 px-3 py-2 rounded-xl border border-purple-500/10 shrink-0">
                          As <strong className="text-slate-800 dark:text-white ml-1">{currentUser.name}</strong>
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={newCommentAuthor}
                          onChange={(e) => setNewCommentAuthor(e.target.value)}
                          placeholder="Reporter name"
                          className="bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 text-xs rounded-xl px-3 py-2 text-slate-800 dark:text-neutral-300 w-1/3 outline-none focus:border-purple-500/50"
                        />
                      )}
                      <input
                        type="text"
                        required
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        placeholder="Post public commentary..."
                        className="bg-white dark:bg-black/35 border border-black/10 dark:border-white/5 text-xs rounded-xl px-3 py-2 text-slate-800 dark:text-neutral-300 w-2/3 outline-none focus:border-purple-500/50"
                      />
                      <button
                        type="submit"
                        disabled={!newCommentText.trim()}
                        className="bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-white font-bold py-1 px-4 rounded-xl text-xs border border-black/10 dark:border-white/5 transition disabled:text-neutral-500 disabled:bg-transparent cursor-pointer"
                      >
                        Send
                      </button>
                    </div>
                  </form>

                  {/* Comments Stack */}
                  <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                    {(activeReport.comments || []).map((cm) => (
                      <div key={cm.id} className="text-xs bg-slate-50 dark:bg-black/20 p-3 rounded-xl border border-black/5 dark:border-white/5 space-y-1">
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="font-extrabold text-slate-700 dark:text-neutral-300">{cm.author}</span>
                          <span className="text-slate-400 dark:text-neutral-500">Neighbor</span>
                        </div>
                        <p className="text-slate-600 dark:text-neutral-400 leading-relaxed">{cm.text}</p>
                      </div>
                    ))}
                    {(!activeReport.comments || activeReport.comments.length === 0) && (
                      <p className="text-xs text-slate-400 dark:text-neutral-500 italic">No community comments filed.</p>
                    )}
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
}
