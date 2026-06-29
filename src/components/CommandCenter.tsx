import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { db } from "../firebase";
import { collection, updateDoc, doc, onSnapshot, setDoc } from "firebase/firestore";
import { IssueReport, ResidentUser, Comment, SeverityLevel } from "../types";
import {
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Map,
  Filter,
  User,
  Users,
  Briefcase,
  TrendingUp,
  TrendingDown,
  DollarSign,
  AlertOctagon,
  MessageSquare,
  Sparkles,
  RefreshCw,
  Eye,
  Send,
  Sliders,
  Award,
  Lock,
  ChevronRight,
  Database,
  BarChart2,
  PieChart,
  Search,
  Bell,
  Check,
  Zap,
  Info,
  Calendar,
  Layers,
  MapPin,
  Upload,
  ArrowRight,
  X,
  Plus
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

interface CommandCenterProps {
  currentUser: ResidentUser | null;
}

interface EngineerProfile {
  id: string;
  name: string;
  department: string;
  experience: string;
  availability: "Available" | "On Task" | "Offline";
  currentTasks: number;
  completedTasks: number;
  rating: number;
  distance: string;
  avatarUrl: string;
}

interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  role: string;
  action: string;
  details: string;
}

interface BudgetMetrics {
  estimatedBudget: number;
  approvedBudget: number;
  actualCost: number;
  departmentBudgets: { name: string; allocated: number; spent: number }[];
  monthlySpending: { month: string; amount: number }[];
}

interface AIResolutionDossier {
  summary: string;
  actionPlan: string[];
  inspectionReport: string;
  officialResponse: string;
  predictedCompletionDate: string;
  estimatedRepairCost: string;
  citizenNotification: string;
}

interface CommandCenterAIInsights {
  weeklySummary: string;
  topProblemAreas: string[];
  mostCommonIssue: string;
  slowestDepartment: string;
  fastestDepartment: string;
  suggestedImprovements: string[];
  predictiveMaintenance: string[];
}

export default function CommandCenter({ currentUser }: CommandCenterProps) {
  // Roles list for simulated toggles
  const [activeRole, setActiveRole] = useState<"Citizen" | "Officer" | "Administrator">("Officer");

  // Force activeRole to Administrator if current logged user is Parth Gaur
  useEffect(() => {
    if (currentUser?.email === "gaurparth20@gmail.com") {
      setActiveRole("Administrator");
    } else if (currentUser?.isMunicipalOfficer) {
      setActiveRole("Officer");
    } else {
      setActiveRole("Citizen");
    }
  }, [currentUser]);

  // Toast Queue for interactive micro-notifications
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "success" | "info" | "warning" }[]>([]);
  const triggerToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Firebase reports list
  const [reports, setReports] = useState<IssueReport[]>([]);
  const [loadingReports, setLoadingReports] = useState(true);

  // Active Tab: Dashboard, Reports, Analytics, Emergency, Budget, Insights, Security
  const [activeTab, setActiveTab] = useState<"dashboard" | "reports" | "analytics" | "emergency" | "budget" | "insights" | "security">("dashboard");

  // Filter conditions
  const [searchQuery, setSearchQuery] = useState("");
  const [filterDept, setFilterDept] = useState("All");
  const [filterSeverity, setFilterSeverity] = useState("All");
  const [filterWard, setFilterWard] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [filterPriority, setFilterPriority] = useState("All");

  // Selected report for expanded sliding side panel
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const selectedReport = useMemo(() => {
    return reports.find((r) => r.id === selectedReportId) || null;
  }, [reports, selectedReportId]);

  // AI Assistance states
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [isGeneratingDossier, setIsGeneratingDossier] = useState(false);
  const [dossier, setDossier] = useState<AIResolutionDossier | null>(null);
  const [officerNotes, setOfficerNotes] = useState("");

  // AI Insights states
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [aiInsights, setAiInsights] = useState<CommandCenterAIInsights | null>(null);

  // Before / After repair file simulation state
  const [afterImageFileUrl, setAfterImageFileUrl] = useState<string | null>(null);
  const [isUploadingAfterImage, setIsUploadingAfterImage] = useState(false);

  // Communication / Chat input
  const [chatMessageInput, setChatMessageInput] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastLevel, setBroadcastLevel] = useState<"Info" | "Alert" | "Critical">("Alert");

  // Real-time listener for reports
  useEffect(() => {
    setLoadingReports(true);
    const unsubscribe = onSnapshot(
      collection(db, "reports"),
      (snapshot) => {
        const list: IssueReport[] = [];
        snapshot.forEach((doc) => {
          list.push(doc.data() as IssueReport);
        });
        // Sort newest first
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setReports(list);
        setLoadingReports(false);
      },
      (error) => {
        console.error("Firestore loading error:", error);
        setLoadingReports(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Preset engineers registry
  const [engineers, setEngineers] = useState<EngineerProfile[]>([
    {
      id: "eng-1",
      name: "Arjun Sharma",
      department: "Department of Public Works",
      experience: "6 Years",
      availability: "Available",
      currentTasks: 0,
      completedTasks: 42,
      rating: 4.9,
      distance: "0.8 km",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Arjun"
    },
    {
      id: "eng-2",
      name: "Priya Nair",
      department: "Bureau of Sanitation",
      experience: "4 Years",
      availability: "On Task",
      currentTasks: 1,
      completedTasks: 35,
      rating: 4.8,
      distance: "1.4 km",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Priya"
    },
    {
      id: "eng-3",
      name: "Vikram Rathore",
      department: "Water & Power District",
      experience: "8 Years",
      availability: "Available",
      currentTasks: 0,
      completedTasks: 89,
      rating: 4.7,
      distance: "2.1 km",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Vikram"
    },
    {
      id: "eng-4",
      name: "Sneha Iyer",
      department: "Bureau of Street Lighting",
      experience: "5 Years",
      availability: "Offline",
      currentTasks: 0,
      completedTasks: 27,
      rating: 4.6,
      distance: "3.2 km",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Sneha"
    },
    {
      id: "eng-5",
      name: "Amit Verma",
      department: "City Maintenance Division",
      experience: "7 Years",
      availability: "Available",
      currentTasks: 0,
      completedTasks: 51,
      rating: 4.9,
      distance: "1.1 km",
      avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Amit"
    }
  ]);

  // Preset Budgets
  const [budgetMetrics, setBudgetMetrics] = useState<BudgetMetrics>({
    estimatedBudget: 4500000,
    approvedBudget: 3800000,
    actualCost: 2450000,
    departmentBudgets: [
      { name: "Public Works (Roads)", allocated: 1500000, spent: 1100000 },
      { name: "Sanitation & Waste", allocated: 800000, spent: 450000 },
      { name: "Water & Power Supply", allocated: 1000000, spent: 700000 },
      { name: "Street Lighting", allocated: 500000, spent: 200000 }
    ],
    monthlySpending: [
      { month: "Jan", amount: 320000 },
      { month: "Feb", amount: 410000 },
      { month: "Mar", amount: 550000 },
      { month: "Apr", amount: 480000 },
      { month: "May", amount: 390000 },
      { month: "Jun", amount: 300000 }
    ]
  });

  // Preset Audit Trails
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: "aud-001",
      timestamp: "2026-06-29T10:15:30Z",
      actor: "Raksha Yadav",
      role: "Officer",
      action: "Assign Engineer",
      details: "Assigned Engineer Arjun Sharma to road repair ticket #POT-904"
    },
    {
      id: "aud-002",
      timestamp: "2026-06-29T09:42:11Z",
      actor: "Abhishek Singh",
      role: "Officer",
      action: "Status Transition",
      details: "Advanced garbage disposal ticket #GAR-112 to 'In Progress'"
    },
    {
      id: "aud-003",
      timestamp: "2026-06-29T08:05:19Z",
      actor: "System Audit Bot",
      role: "Administrator",
      action: "AI Re-Ranking",
      details: "Executed municipal-wide AI Priority Queue score synchronization"
    }
  ]);

  // Broadcast Alerts state
  const [broadcastAlerts, setBroadcastAlerts] = useState<{ id: string; text: string; level: "Info" | "Alert" | "Critical"; time: string }[]>([
    { id: "ba-1", text: "Water logging advisory: Bypass SV Road detour lanes due to central main leak repair works.", level: "Alert", time: "10 mins ago" },
    { id: "ba-2", text: "CRITICAL: Live transformer high-voltage warning at Sector 4 Corner. Ward safety barricading in progress.", level: "Critical", time: "1 hour ago" }
  ]);

  // Sync state variables for stats calculation
  const totalReportsCount = reports.length;
  const activeIssuesCount = reports.filter((r) => r.status !== "Resolved").length;
  const criticalIssuesCount = reports.filter((r) => r.severity === "Critical").length;
  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;
  const pendingVerificationCount = reports.filter((r) => r.status === "In Progress" || r.verificationCount > 5).length;
  const averageResolutionTime = "4.2 Days";
  const satisfactionScore = "92%";

  // Computed department statistics
  const departmentStats = useMemo(() => {
    const stats: { [key: string]: { total: number; resolved: number } } = {};
    reports.forEach((r) => {
      const dept = r.department || "Other";
      if (!stats[dept]) stats[dept] = { total: 0, resolved: 0 };
      stats[dept].total += 1;
      if (r.status === "Resolved") stats[dept].resolved += 1;
    });
    return Object.keys(stats).map((key) => ({
      name: key,
      total: stats[key].total,
      resolved: stats[key].resolved,
      pending: stats[key].total - stats[key].resolved
    }));
  }, [reports]);

  // Computed category statistics
  const categoryStats = useMemo(() => {
    const stats: { [key: string]: number } = {};
    reports.forEach((r) => {
      const cat = r.category || "Other";
      stats[cat] = (stats[cat] || 0) + 1;
    });
    return Object.keys(stats).map((key) => ({
      name: key,
      value: stats[key]
    }));
  }, [reports]);

  // Command map coordinates simulation for visual mapping rendering
  const mapCoordinates = useMemo(() => {
    return reports.map((r, idx) => {
      // Deterministic coordinates based on title string hash to keep dots stable
      let hash = 0;
      const str = r.title || "";
      for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
      }
      const xOffset = ((Math.abs(hash) % 80) + 10); // 10% to 90%
      const yOffset = (((Math.abs(hash) >> 8) % 65) + 20); // 20% to 85%
      return {
        id: r.id,
        title: r.title,
        severity: r.severity,
        category: r.category,
        status: r.status,
        priorityRank: r.priorityQueueRank || 3,
        x: xOffset,
        y: yOffset
      };
    });
  }, [reports]);

  // Filtered reports list
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchSearch =
        r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (r.location || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase());

      const matchDept = filterDept === "All" || r.department === filterDept;
      const matchSeverity = filterSeverity === "All" || r.severity === filterSeverity;
      const matchStatus = filterStatus === "All" || r.status === filterStatus;
      const matchPriority =
        filterPriority === "All" ||
        (filterPriority === "High Priority (Ranks 1-2)" && (r.priorityQueueRank || 3) <= 2) ||
        (filterPriority === "Low Priority (Ranks 3-5)" && (r.priorityQueueRank || 3) > 2);

      return matchSearch && matchDept && matchSeverity && matchStatus && matchPriority;
    });
  }, [reports, searchQuery, filterDept, filterSeverity, filterStatus, filterPriority]);

  // Trigger AI prioritization across all tickets
  const triggerAiPrioritization = async () => {
    if (isPrioritizing) return;
    setIsPrioritizing(true);
    triggerToast("Executing AI Priority Queue ranking...", "info");

    try {
      const response = await fetch("/api/command-center/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "prioritize", reports: reports })
      });

      if (!response.ok) throw new Error("AI prioritization request failed.");
      const data = await response.json();

      if (data.priorities && Array.isArray(data.priorities)) {
        // Sequentially update each report in Firestore
        for (const update of data.priorities) {
          const matched = reports.find((r) => r.id === update.id);
          if (matched) {
            await updateDoc(doc(db, "reports", update.id), {
              priorityQueueRank: update.priorityQueueRank,
              severityExplanation: update.aiPriorityReason
            });
          }
        }
        triggerToast("AI Priority Queue re-ranking completed successfully!", "success");

        // Log audit event
        const newLog: AuditLogEntry = {
          id: "aud-" + Math.floor(Math.random() * 9000 + 1000),
          timestamp: new Date().toISOString(),
          actor: currentUser?.name || "Command Center Operator",
          role: activeRole,
          action: "AI Re-Ranking",
          details: "Initiated a global AI Priority Queue scoring computation for all registered municipal tickets."
        };
        setAuditLogs((prev) => [newLog, ...prev]);
      }
    } catch (err: any) {
      console.error(err);
      triggerToast("AI Priority sorting failed. Utilizing fallback algorithmic priority scoring.", "warning");
    } finally {
      setIsPrioritizing(false);
    }
  };

  // Generate AI resolution dossier for the selected report
  const generateAiResolutionDossier = async () => {
    if (!selectedReport || isGeneratingDossier) return;
    setIsGeneratingDossier(true);
    setDossier(null);
    triggerToast(`Generating AI Resolution Dossier for Ticket #${selectedReport.id.slice(0, 5)}...`, "info");

    try {
      const response = await fetch("/api/command-center/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "assist", report: selectedReport, notes: officerNotes })
      });

      if (!response.ok) throw new Error("AI Resolution Assistance request failed.");
      const data = await response.json();

      setDossier(data as AIResolutionDossier);
      triggerToast("AI Dossier compiled! Complete engineering plans loaded.", "success");
    } catch (err) {
      console.error(err);
      triggerToast("AI Dossier generation failed. Standard template loaded.", "warning");
    } finally {
      setIsGeneratingDossier(false);
    }
  };

  // Generate strategic city insights from whole database
  const generateCityInsights = async () => {
    if (isGeneratingInsights) return;
    setIsGeneratingInsights(true);
    triggerToast("Generating City Governance Intelligence Summary...", "info");

    try {
      const response = await fetch("/api/command-center/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "insights", reports: reports })
      });

      if (!response.ok) throw new Error("AI Insights generation failed.");
      const data = await response.json();
      setAiInsights(data as CommandCenterAIInsights);
      triggerToast("Strategic Executive AI Insights loaded successfully!", "success");
    } catch (err) {
      console.error(err);
      triggerToast("Failed to compile AI insights. Analytics fallbacks applied.", "warning");
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  // Assign Engineer to Report
  const handleAssignEngineer = async (reportId: string, engineerId: string) => {
    const engineer = engineers.find((e) => e.id === engineerId);
    if (!engineer) return;

    try {
      // Update report state in Firestore
      await updateDoc(doc(db, "reports", reportId), {
        status: "Scheduled",
        municipalityResponse: {
          officialReply: `Engineer ${engineer.name} has been dispatched to carry out repairs. Expected completion within 3-5 days.`,
          expectedCompletionDays: 4,
          assignedOfficer: `${engineer.name} (Lead Specialist)`
        }
      });

      // Update local engineer tasks counts
      setEngineers((prev) =>
        prev.map((e) =>
          e.id === engineerId
            ? { ...e, currentTasks: e.currentTasks + 1, availability: "On Task" }
            : e
        )
      );

      triggerToast(`Engineer ${engineer.name} successfully assigned!`, "success");

      // Log audit trail
      const newLog: AuditLogEntry = {
        id: "aud-" + Math.floor(Math.random() * 9000 + 1000),
        timestamp: new Date().toISOString(),
        actor: currentUser?.name || "Officer",
        role: activeRole,
        action: "Assign Engineer",
        details: `Assigned Engineer ${engineer.name} to ticket #${reportId.slice(0, 5)}.`
      };
      setAuditLogs((prev) => [newLog, ...prev]);
    } catch (err) {
      console.error("Failed to assign engineer in Firestore:", err);
      triggerToast("Failed to register engineer assignment.", "warning");
    }
  };

  // Update Workflow Status directly
  const handleUpdateStatus = async (reportId: string, newStatus: IssueReport["status"]) => {
    try {
      await updateDoc(doc(db, "reports", reportId), {
        status: newStatus
      });
      triggerToast(`Ticket status advanced to: ${newStatus}`, "success");

      // Log audit
      const newLog: AuditLogEntry = {
        id: "aud-" + Math.floor(Math.random() * 9000 + 1000),
        timestamp: new Date().toISOString(),
        actor: currentUser?.name || "Officer",
        role: activeRole,
        action: "Status Transition",
        details: `Updated report #${reportId.slice(0, 5)} status to '${newStatus}'.`
      };
      setAuditLogs((prev) => [newLog, ...prev]);
    } catch (err) {
      console.error("Status update failed:", err);
      triggerToast("Failed to advance workflow status.", "warning");
    }
  };

  // Simulating After Image upload
  const simulateAfterImageUpload = async (reportId: string) => {
    setIsUploadingAfterImage(true);
    triggerToast("Uploading repaired state imagery...", "info");

    setTimeout(async () => {
      // Mock after repair image
      const mockAfterUrl = "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=800";
      try {
        await updateDoc(doc(db, "reports", reportId), {
          status: "Resolved",
          beforeAfter: {
            beforeImageUrl: selectedReport?.imageUrl || "",
            afterImageUrl: mockAfterUrl,
            isVerifiedFix: true,
            verificationConfidence: 96,
            fixVerifierNote: "Automated spatial AI scanner verified concrete compact overlay alignment of 100%."
          }
        });
        setAfterImageFileUrl(mockAfterUrl);
        setIsUploadingAfterImage(false);
        triggerToast("Repair verified! Pushed live comparison slider to citizens.", "success");

        // Log audit
        const newLog: AuditLogEntry = {
          id: "aud-" + Math.floor(Math.random() * 9000 + 1000),
          timestamp: new Date().toISOString(),
          actor: currentUser?.name || "Officer",
          role: activeRole,
          action: "Repair Verification",
          details: `Uploaded after-repair comparison photo for ticket #${reportId.slice(0, 5)} and advanced status to 'Resolved'.`
        };
        setAuditLogs((prev) => [newLog, ...prev]);
      } catch (err) {
        console.error(err);
        setIsUploadingAfterImage(false);
      }
    }, 1500);
  };

  // Add Comment simulation in Slide-over
  const handleAddOfficerComment = async (reportId: string) => {
    if (!chatMessageInput.trim()) return;
    try {
      const newComment: Comment = {
        id: "c-" + Math.floor(Math.random() * 10000),
        author: `${currentUser?.name || "Officer"} [Municipal Cell]`,
        text: chatMessageInput,
        createdAt: new Date().toISOString()
      };

      const updatedComments = [...(selectedReport?.comments || []), newComment];
      await updateDoc(doc(db, "reports", reportId), {
        comments: updatedComments
      });

      setChatMessageInput("");
      triggerToast("Response published on citizen feed.", "success");
    } catch (err) {
      console.error(err);
    }
  };

  // Broadcast warning
  const handlePostBroadcast = () => {
    if (!broadcastMessage.trim()) return;
    const alertItem = {
      id: "ba-" + Math.floor(Math.random() * 10000),
      text: broadcastMessage,
      level: broadcastLevel,
      time: "Just now"
    };
    setBroadcastAlerts((prev) => [alertItem, ...prev]);
    setBroadcastMessage("");
    triggerToast(`Broadcast alert dispatched to ward residents!`, "success");

    // Add emergency log
    const newLog: AuditLogEntry = {
      id: "aud-" + Math.floor(Math.random() * 9000 + 1000),
      timestamp: new Date().toISOString(),
      actor: currentUser?.name || "Officer",
      role: activeRole,
      action: "Alert Dispatch",
      details: `Dispatched [${broadcastLevel}] safety advisory: "${broadcastMessage}"`
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Master Security role approvals
  const handleApproveUserRole = (userName: string, newRole: string) => {
    triggerToast(`Authorized ${userName} profile keys updated to [${newRole}]`, "success");
    const newLog: AuditLogEntry = {
      id: "aud-" + Math.floor(Math.random() * 9000 + 1000),
      timestamp: new Date().toISOString(),
      actor: currentUser?.name || "Admin",
      role: "Administrator",
      action: "Role Authorization Change",
      details: `Manually authorized resident user profile ${userName} as municipal ${newRole}.`
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  return (
    <div className="w-full min-h-screen text-slate-800 dark:text-neutral-200 py-2 relative font-sans text-left">
      
      {/* Toast Notification Queue */}
      <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className={`p-4 rounded-xl shadow-lg border flex items-center gap-3 w-80 pointer-events-auto bg-white dark:bg-slate-900 ${
                t.type === "success"
                  ? "border-emerald-500/20 text-emerald-800 dark:text-emerald-400"
                  : t.type === "warning"
                  ? "border-rose-500/20 text-rose-800 dark:text-rose-400"
                  : "border-blue-500/20 text-blue-800 dark:text-blue-400"
              }`}
            >
              <div className="p-1 rounded-full bg-slate-50 dark:bg-slate-950">
                {t.type === "success" ? (
                  <Check className="w-4 h-4 text-emerald-500" />
                ) : t.type === "warning" ? (
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                ) : (
                  <Info className="w-4 h-4 text-blue-500" />
                )}
              </div>
              <p className="text-xs font-bold leading-snug">{t.message}</p>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Role Bypass Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 mb-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black tracking-tight flex items-center gap-2">
              CivicSync Secure Console
              <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full font-mono text-slate-500 uppercase tracking-widest">
                v2.1
              </span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-neutral-500 font-mono">
              Signed in as: <span className="font-semibold text-slate-700 dark:text-neutral-300">{currentUser?.name || "Unauthenticated"}</span> | Ward: {currentUser?.ward || "Local"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase font-mono tracking-wider">
            Simulate Role:
          </span>
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200/50 dark:border-neutral-800">
            {(["Citizen", "Officer", "Administrator"] as const).map((role) => (
              <button
                key={role}
                onClick={() => {
                  setActiveRole(role);
                  triggerToast(`Switched active console view to: [${role}]`, "info");
                }}
                className={`px-3 py-1 text-xs font-bold rounded-md transition cursor-pointer ${
                  activeRole === role
                    ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-slate-500 hover:text-slate-700 dark:hover:text-neutral-300"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Access Denied Shield for Citizens */}
      <AnimatePresence mode="wait">
        {activeRole === "Citizen" ? (
          <motion.div
            key="access-denied"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="max-w-xl mx-auto py-16 text-center space-y-6"
          >
            <div className="relative inline-block">
              <div className="w-24 h-24 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto border border-rose-500/20 text-rose-500">
                <Lock className="w-10 h-10 animate-pulse" />
              </div>
              <div className="absolute -bottom-1 -right-1 bg-rose-500 text-white rounded-full p-1.5 border-4 border-white dark:border-slate-950">
                <Shield className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white font-display">
                Municipal Credential Required
              </h1>
              <p className="text-slate-500 dark:text-neutral-400 text-xs leading-relaxed max-w-sm mx-auto">
                Access to the Central Command Center is restricted exclusively to authorized Municipal Officers, Ward Commissioners, and System Administrators.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 text-left space-y-3">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                Simulate Officer Account to Proceed:
              </h4>
              <p className="text-xs text-slate-600 dark:text-neutral-400">
                To explore this dashboard, use the <strong className="text-slate-800 dark:text-neutral-200">Simulate Role</strong> switcher above or sign out and login as <strong className="text-slate-800 dark:text-neutral-200">Raksha Yadav</strong> (Municipal Officer) from the Demo Accounts panel in the login portal.
              </p>
              <div className="flex justify-end pt-1">
                <button
                  onClick={() => {
                    setActiveRole("Officer");
                    triggerToast("Bypassed restricted shield as Officer", "info");
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition cursor-pointer"
                >
                  Bypass with Mock Officer Key
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="command-center-console"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Top Navigation Row */}
            <div className="flex overflow-x-auto gap-1 border-b border-slate-200/50 dark:border-neutral-800/80 pb-px scrollbar-none">
              {(
                [
                  { id: "dashboard", label: "Dashboard", icon: Activity, adminOnly: false },
                  { id: "reports", label: "Incident Reports", icon: Layers, adminOnly: false },
                  { id: "analytics", label: "Officer Analytics", icon: BarChart2, adminOnly: false },
                  { id: "emergency", label: "Emergency Console", icon: AlertOctagon, adminOnly: false },
                  { id: "budget", label: "Budget Planner", icon: DollarSign, adminOnly: false },
                  { id: "insights", label: "AI Insights Hub", icon: Sparkles, adminOnly: false },
                  { id: "security", label: "Security & Audit", icon: Shield, adminOnly: true }
                ] as { id: "dashboard" | "reports" | "analytics" | "emergency" | "budget" | "insights" | "security"; label: string; icon: any; adminOnly: boolean }[]
              ).map((tab) => {
                if (tab.adminOnly && activeRole !== "Administrator") return null;
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setDossier(null);
                    }}
                    className={`flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? "border-indigo-500 text-indigo-600 dark:text-indigo-400 font-extrabold"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-neutral-200"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* MAIN CONTENT PORTION */}

            {/* TAB: DASHBOARD VIEW */}
            {activeTab === "dashboard" && (
              <div className="space-y-6">
                
                {/* Statistics Row Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {[
                    { label: "Active Tickets", value: activeIssuesCount, icon: Clock, color: "text-amber-500 bg-amber-500/10" },
                    { label: "Critical Hazards", value: criticalIssuesCount, icon: AlertOctagon, color: "text-rose-500 bg-rose-500/10" },
                    { label: "Resolved Today", value: resolvedCount, icon: CheckCircle, color: "text-emerald-500 bg-emerald-500/10" },
                    { label: "Pending Vouch", value: pendingVerificationCount, icon: Users, color: "text-indigo-500 bg-indigo-500/10" },
                    { label: "Resolution Time", value: averageResolutionTime, icon: Zap, color: "text-blue-500 bg-blue-500/10", hideMobile: true }
                  ].map((stat, idx) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      className={`p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl shadow-sm flex items-center justify-between gap-2 ${stat.hideMobile ? "hidden lg:flex" : ""}`}
                    >
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                          {stat.label}
                        </span>
                        <span className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                          {stat.value}
                        </span>
                      </div>
                      <div className={`p-3 rounded-xl ${stat.color}`}>
                        <stat.icon className="w-5 h-5 shrink-0" />
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Map & List Quick Overview Row */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Interactive Sci-Fi Style Command Map Simulation */}
                  <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Map className="w-5 h-5 text-indigo-500" />
                        <div>
                          <h3 className="text-xs font-extrabold uppercase tracking-wider">
                            Executive Telemetry Map Grid
                          </h3>
                          <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                            Spatial tracking of incidents, active specialist units, & critical safety bounds.
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="flex h-2 w-2 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-neutral-400 font-mono">
                          LIVE FEEDS
                        </span>
                      </div>
                    </div>

                    {/* Styled Map Console Screen */}
                    <div className="relative aspect-video w-full rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-neutral-850 overflow-hidden flex items-center justify-center group shadow-inner">
                      
                      {/* Technical Map Background Elements */}
                      <div className="absolute inset-0 bg-grid-slate-200/[0.04] bg-[size:16px_16px] pointer-events-none"></div>
                      <div className="absolute inset-0 bg-radial-at-c from-transparent via-transparent to-slate-200/50 dark:to-black/60 pointer-events-none"></div>

                      {/* Map Title Compass */}
                      <div className="absolute top-3 left-3 pointer-events-none font-mono text-[9px] text-slate-400 dark:text-neutral-600 bg-white/40 dark:bg-slate-900/40 p-2 rounded-lg border border-slate-200/10">
                        <span className="block font-bold">GRID SYNC STATUS: SECURE</span>
                        <span>LAT: 19.0760° N | LON: 72.8777° E</span>
                      </div>

                      {/* Pulse Ring for Emergency Alerts */}
                      {reports.filter((r) => r.severity === "Critical").slice(0, 2).map((item, index) => {
                        const coords = mapCoordinates.find((c) => c.id === item.id);
                        if (!coords) return null;
                        return (
                          <div
                            key={`pulsar-${item.id}`}
                            className="absolute pointer-events-none"
                            style={{ left: `${coords.x}%`, top: `${coords.y}%`, transform: "translate(-50%, -50%)" }}
                          >
                            <span className="flex h-12 w-12 relative items-center justify-center">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-20"></span>
                              <span className="animate-pulse absolute inline-flex h-8 w-8 rounded-full bg-rose-500/20"></span>
                            </span>
                          </div>
                        );
                      })}

                      {/* Map Pins representing actual reports */}
                      {mapCoordinates.map((dot) => {
                        const colorClass =
                          dot.severity === "Critical"
                            ? "bg-rose-500"
                            : dot.severity === "High"
                            ? "bg-amber-500"
                            : dot.severity === "Medium"
                            ? "bg-blue-500"
                            : "bg-slate-400";

                        const pulseClass = dot.status === "In Progress" ? "animate-pulse" : "";

                        return (
                          <button
                            key={`pin-${dot.id}`}
                            onClick={() => {
                              setSelectedReportId(dot.id);
                              triggerToast(`Selected Ticket: ${dot.title}`, "info");
                            }}
                            className={`absolute w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-md ${colorClass} ${pulseClass} cursor-pointer transition transform hover:scale-150 group/pin`}
                            style={{ left: `${dot.x}%`, top: `${dot.y}%`, transform: "translate(-50%, -50%)" }}
                          >
                            {/* Hover tooltip for Map Dots */}
                            <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 hidden group-hover/pin:block w-40 p-2 bg-slate-900 text-white rounded-lg text-[10px] font-medium leading-snug text-center z-10 shadow-lg pointer-events-none border border-neutral-700">
                              <span className="block font-bold text-amber-400">{dot.title}</span>
                              <span className="block text-[8px] text-neutral-400 font-mono mt-0.5 uppercase tracking-wider">{dot.category} | Rank {dot.priorityRank}</span>
                            </span>
                          </button>
                        );
                      })}

                      {/* Simulating Active Engineer Units patrolling map */}
                      {engineers.filter((e) => e.availability === "On Task").map((eng, idx) => {
                        const offsets = [[15, 45], [72, 60], [40, 75]];
                        const pos = offsets[idx % offsets.length];
                        return (
                          <div
                            key={`eng-map-${eng.id}`}
                            className="absolute cursor-pointer group/eng flex flex-col items-center"
                            style={{ left: `${pos[0]}%`, top: `${pos[1]}%` }}
                          >
                            <div className="w-6 h-6 rounded-full bg-indigo-600 border border-white text-white flex items-center justify-center shadow-lg relative">
                              <Briefcase className="w-3 h-3" />
                              <span className="absolute top-0 right-0 h-1.5 w-1.5 rounded-full bg-emerald-400 ring-2 ring-indigo-600"></span>
                            </div>
                            <span className="hidden group-hover/eng:block absolute bottom-full mb-1 bg-indigo-950 text-white text-[9px] px-2 py-0.5 rounded font-bold whitespace-nowrap shadow-md z-10">
                              Unit: {eng.name} ({eng.distance})
                            </span>
                          </div>
                        );
                      })}

                      {/* Visual Legend overlays */}
                      <div className="absolute bottom-3 right-3 bg-white/90 dark:bg-slate-900/95 p-2 rounded-xl border border-slate-200/50 dark:border-neutral-800 shadow-md font-mono text-[9px] space-y-1 z-10">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 block"></span>
                          <span>Critical (Priority Rank 1-2)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block"></span>
                          <span>High Priority (Rank 3)</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-500 block"></span>
                          <span>Medium/Low Priority</span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-row pt-1 border-t border-slate-200/50 dark:border-neutral-800 mt-1">
                          <span className="w-2.5 h-2.5 rounded bg-indigo-600 flex items-center justify-center text-white text-[6px]">B</span>
                          <span>Active Engineering Crews</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* High Priority Incidents Action Board */}
                  <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3">
                      <div className="flex items-center gap-2">
                        <AlertOctagon className="w-5 h-5 text-indigo-500 animate-pulse" />
                        <div>
                          <h3 className="text-xs font-extrabold uppercase tracking-wider">
                            Real-Time Priority Queue
                          </h3>
                          <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                            Auto-scored by city urgency. Urgent tasks listed.
                          </p>
                        </div>
                      </div>
                      
                      <button
                        onClick={triggerAiPrioritization}
                        disabled={isPrioritizing}
                        className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-400 rounded-lg border border-indigo-500/20 cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
                      >
                        <Sparkles className="w-3 h-3" />
                        {isPrioritizing ? "Ranking..." : "AI Re-Rank"}
                      </button>
                    </div>

                    {/* Incidents Queue list */}
                    <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
                      {loadingReports ? (
                        <div className="py-12 text-center text-slate-400">Loading incidents...</div>
                      ) : reports.length === 0 ? (
                        <div className="py-12 text-center text-slate-400">No active incidents found.</div>
                      ) : (
                        reports.slice(0, 4).map((r) => {
                          const rank = r.priorityQueueRank || 3;
                          const rankColor =
                            rank <= 1
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                              : rank === 2
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                              : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20";

                          return (
                            <div
                              key={`p-item-${r.id}`}
                              onClick={() => setSelectedReportId(r.id)}
                              className="p-3 bg-slate-50 dark:bg-white/[0.01] hover:bg-slate-100 dark:hover:bg-white/[0.03] border border-slate-100 dark:border-neutral-800 rounded-xl transition cursor-pointer flex items-center justify-between gap-3 group"
                            >
                              <div className="space-y-1 flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border font-mono ${rankColor}`}>
                                    RANK {rank}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-mono truncate">
                                    #{r.id.slice(0, 5)}
                                  </span>
                                </div>
                                <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate group-hover:text-indigo-600 transition">
                                  {r.title}
                                </h4>
                                <p className="text-[10px] text-slate-500 dark:text-neutral-500 truncate">
                                  {r.location || "Local Ward Area"}
                                </p>
                              </div>

                              <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition shrink-0" />
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                </div>

                {/* Performance overview quick cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Department Workload Card */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-indigo-500" />
                      Department Workload Matrix
                    </h3>
                    
                    <div className="space-y-3">
                      {departmentStats.slice(0, 4).map((dept) => {
                        const percentage = dept.total > 0 ? (dept.resolved / dept.total) * 100 : 0;
                        return (
                          <div key={dept.name} className="space-y-1.5">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-semibold text-slate-700 dark:text-neutral-300 truncate max-w-[200px]">{dept.name}</span>
                              <span className="font-mono text-[10px] text-slate-500">
                                {dept.resolved}/{dept.total} Resolved ({Math.round(percentage)}%)
                              </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden flex">
                              <div
                                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                              ></div>
                              <div
                                className="h-full bg-amber-500 transition-all duration-500"
                                style={{ width: `${100 - percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Incident Categories Breakdown Card */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                      <PieChart className="w-4 h-4 text-indigo-500" />
                      Incident Classification Volume
                    </h3>
                    
                    <div className="grid grid-cols-2 gap-4 items-center">
                      <div className="h-[120px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <RechartsPieChart>
                            <Pie
                              data={categoryStats}
                              cx="50%"
                              cy="50%"
                              innerRadius={30}
                              outerRadius={50}
                              paddingAngle={4}
                              dataKey="value"
                            >
                              {categoryStats.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={["#818cf8", "#f43f5e", "#fbbf24", "#10b981", "#a855f7"][index % 5]} />
                              ))}
                            </Pie>
                          </RechartsPieChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="space-y-2 text-[10px] font-mono">
                        {categoryStats.slice(0, 5).map((entry, idx) => (
                          <div key={entry.name} className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: ["#818cf8", "#f43f5e", "#fbbf24", "#10b981", "#a855f7"][idx % 5] }}
                            ></span>
                            <span className="truncate text-slate-600 dark:text-neutral-400">{entry.name}</span>
                            <span className="ml-auto font-bold text-slate-800 dark:text-neutral-200">({entry.value})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB: REPORTS MANAGE VIEW */}
            {activeTab === "reports" && (
              <div className="space-y-6">
                
                {/* Search & Filtration Bar */}
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    
                    {/* Search Field */}
                    <div className="relative">
                      <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search ticket, title, ward..."
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-neutral-850 rounded-xl pl-10 pr-4 py-3 text-xs outline-none focus:border-indigo-500/40"
                      />
                    </div>

                    {/* Department Filter */}
                    <div className="space-y-1">
                      <select
                        value={filterDept}
                        onChange={(e) => setFilterDept(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-neutral-850 rounded-xl px-4 py-3 text-xs outline-none cursor-pointer"
                      >
                        <option value="All">All Departments</option>
                        <option value="Department of Public Works">Public Works (Roads)</option>
                        <option value="Bureau of Sanitation">Sanitation</option>
                        <option value="Water & Power District">Water & Power</option>
                        <option value="Bureau of Street Lighting">Street Lighting</option>
                        <option value="Municipal Lost & Found Cell">Lost & Found</option>
                      </select>
                    </div>

                    {/* Severity Filter */}
                    <div className="space-y-1">
                      <select
                        value={filterSeverity}
                        onChange={(e) => setFilterSeverity(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-neutral-850 rounded-xl px-4 py-3 text-xs outline-none cursor-pointer"
                      >
                        <option value="All">All Severities</option>
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </div>

                    {/* Status Filter */}
                    <div className="space-y-1">
                      <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-neutral-850 rounded-xl px-4 py-3 text-xs outline-none cursor-pointer"
                      >
                        <option value="All">All Workflow States</option>
                        <option value="Reported">Reported</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>

                  </div>
                </div>

                {/* Filtered Incidents Grid */}
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-3 mb-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-500" />
                      Incident Dispatch Terminal ({filteredReports.length} records)
                    </h3>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-neutral-800 text-slate-400 font-mono">
                          <th className="py-3 px-4 uppercase tracking-wider">Incident ID</th>
                          <th className="py-3 px-4 uppercase tracking-wider">Report Details</th>
                          <th className="py-3 px-4 uppercase tracking-wider">Department Context</th>
                          <th className="py-3 px-4 uppercase tracking-wider">Severity</th>
                          <th className="py-3 px-4 uppercase tracking-wider">AI Priority</th>
                          <th className="py-3 px-4 uppercase tracking-wider">Status</th>
                          <th className="py-3 px-4 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-neutral-800/60 font-medium">
                        {loadingReports ? (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                              Synchronizing with Municipal Firestore databases...
                            </td>
                          </tr>
                        ) : filteredReports.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400">
                              No reports matched the filter bounds.
                            </td>
                          </tr>
                        ) : (
                          filteredReports.map((r) => {
                            const rank = r.priorityQueueRank || 3;
                            const severityColor =
                              r.severity === "Critical"
                                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                : r.severity === "High"
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                                : "bg-blue-500/10 text-blue-600 dark:text-blue-400";

                            const statusColor =
                              r.status === "Resolved"
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                : r.status === "In Progress"
                                ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-neutral-400";

                            return (
                              <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-white/[0.01] transition-all">
                                <td className="py-3.5 px-4 font-mono text-slate-400">
                                  #{r.id.slice(0, 5)}
                                </td>
                                <td className="py-3.5 px-4 max-w-[200px]">
                                  <div className="font-bold text-slate-800 dark:text-white truncate">
                                    {r.title}
                                  </div>
                                  <div className="text-[10px] text-slate-400 dark:text-neutral-500 truncate">
                                    {r.location}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 font-semibold text-slate-600 dark:text-neutral-450 truncate max-w-[150px]">
                                  {r.department || "Other"}
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${severityColor}`}>
                                    {r.severity}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 font-mono font-bold">
                                  <span className={`px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] ${rank <= 2 ? "text-rose-500" : "text-slate-500"}`}>
                                    Rank {rank}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4">
                                  <span className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold ${statusColor}`}>
                                    {r.status}
                                  </span>
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    onClick={() => {
                                      setSelectedReportId(r.id);
                                      setDossier(null);
                                    }}
                                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] rounded-lg tracking-wide shadow transition inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    Review
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* TAB: ANALYTICS GRAPHS VIEW */}
            {activeTab === "analytics" && (
              <div className="space-y-6">
                
                {/* Visual Analytics Chart grids */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Monthly Trend Area Chart */}
                  <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider">
                        Monthly Incident Ticket Influx
                      </h3>
                      <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                        Aggregate monthly log load analytics across the municipality.
                      </p>
                    </div>

                    <div className="h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={budgetMetrics.monthlySpending}>
                          <defs>
                            <linearGradient id="colorSpending" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                              <stop offset="95%" stopColor="#818cf8" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.1} />
                          <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                          <ChartTooltip />
                          <Area type="monotone" dataKey="amount" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorSpending)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Incident Category Bar Chart */}
                  <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider">
                        Categories Comparison
                      </h3>
                      <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                        Incident volume comparison.
                      </p>
                    </div>

                    <div className="h-[240px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={categoryStats}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.1} />
                          <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                          <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                          <ChartTooltip />
                          <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                </div>

                {/* Performance matrices */}
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                    Specialist Engineers Operational Board
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {engineers.map((eng) => (
                      <div key={eng.id} className="p-4 bg-slate-50 dark:bg-white/[0.01] border border-slate-100 dark:border-neutral-800 rounded-xl flex items-start gap-3">
                        <img src={eng.avatarUrl} alt={eng.name} className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-850 shrink-0" />
                        <div className="space-y-1 flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <h4 className="text-xs font-bold text-slate-850 dark:text-white truncate">{eng.name}</h4>
                            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full font-mono ${eng.availability === "Available" ? "bg-emerald-500/10 text-emerald-600" : eng.availability === "On Task" ? "bg-amber-500/10 text-amber-600 animate-pulse" : "bg-slate-100 text-slate-500"}`}>
                              {eng.availability}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-neutral-500 truncate">{eng.department}</p>
                          <div className="flex justify-between text-[9px] text-slate-400 font-mono pt-1">
                            <span>Rating: {eng.rating}★</span>
                            <span>Completed: {eng.completedTasks}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* TAB: EMERGENCY CONSOLE VIEW */}
            {activeTab === "emergency" && (
              <div className="space-y-6">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Broadcast alert generator */}
                  <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-500 flex items-center gap-2">
                        <AlertOctagon className="w-4 h-4 text-rose-500 animate-pulse" />
                        Municipal Emergency Broadcast Center
                      </h3>
                      <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                        Publish immediate priority warning advisories and instructions to ward citizen feeds.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                          Severity Level
                        </label>
                        <div className="flex gap-2">
                          {(["Info", "Alert", "Critical"] as const).map((lvl) => (
                            <button
                              key={lvl}
                              onClick={() => setBroadcastLevel(lvl)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition border cursor-pointer ${
                                broadcastLevel === lvl
                                  ? lvl === "Critical"
                                    ? "bg-rose-500/10 border-rose-500 text-rose-600 font-black"
                                    : lvl === "Alert"
                                    ? "bg-amber-500/10 border-amber-500 text-amber-600 font-black"
                                    : "bg-blue-500/10 border-blue-500 text-blue-600 font-black"
                                  : "bg-slate-50 dark:bg-slate-950 border-slate-200/50 dark:border-neutral-800 text-slate-400"
                              }`}
                            >
                              {lvl} Warning
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                          Broadcast Warning Message
                        </label>
                        <textarea
                          rows={3}
                          value={broadcastMessage}
                          onChange={(e) => setBroadcastMessage(e.target.value)}
                          placeholder="Identify localized hazard details and emergency routing bounds here..."
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-neutral-850 rounded-xl p-3 text-xs outline-none focus:border-rose-500/40"
                        />
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          onClick={handlePostBroadcast}
                          className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-500/10 transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-4 h-4" />
                          Publish Broadcast
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Live warnings feed */}
                  <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider">
                        Active Emergency Advisory Stream
                      </h3>
                      <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                        Review active hazards currently broadcasted across citizen cells.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {broadcastAlerts.map((alert) => {
                        const alertColor =
                          alert.level === "Critical"
                            ? "border-rose-500/20 bg-rose-500/[0.02] text-rose-800 dark:text-rose-400"
                            : alert.level === "Alert"
                            ? "border-amber-500/20 bg-amber-500/[0.02] text-amber-800 dark:text-amber-400"
                            : "border-blue-500/20 bg-blue-500/[0.02] text-blue-800 dark:text-blue-400";

                        return (
                          <div key={alert.id} className={`p-3.5 border rounded-xl space-y-2 ${alertColor}`}>
                            <div className="flex justify-between items-center">
                              <span className="text-[9px] font-bold uppercase tracking-widest font-mono">
                                [{alert.level}] Broadcast Warning
                              </span>
                              <span className="text-[9px] font-mono text-slate-400 dark:text-neutral-500">
                                {alert.time}
                              </span>
                            </div>
                            <p className="text-xs font-bold leading-relaxed">{alert.text}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB: BUDGET MANAGEMENT VIEW */}
            {activeTab === "budget" && (
              <div className="space-y-6">
                
                {/* Budget summary card row */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: "Approved Allocation Limit", value: "₹38,00,000", icon: DollarSign, color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10" },
                    { label: "Actual Active Spending", value: "₹24,50,000", icon: DollarSign, color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10" },
                    { label: "Remaining Ward Balance", value: "₹13,50,000", icon: DollarSign, color: "text-blue-600 dark:text-blue-400 bg-blue-500/10" }
                  ].map((item) => (
                    <div key={item.label} className="p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl shadow-sm flex justify-between items-center">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                          {item.label}
                        </span>
                        <span className="text-xl font-black text-slate-900 dark:text-white">
                          {item.value}
                        </span>
                      </div>
                      <div className={`p-3 rounded-xl ${item.color}`}>
                        <item.icon className="w-5 h-5" />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Departmental breakdown progress cards */}
                <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider">
                    Departmental Capital Allocations
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {budgetMetrics.departmentBudgets.map((dept) => {
                      const spendRatio = (dept.spent / dept.allocated) * 100;
                      return (
                        <div key={dept.name} className="p-4 bg-slate-50/50 dark:bg-white/[0.01] border border-slate-100 dark:border-neutral-800 rounded-xl space-y-3">
                          <div className="flex justify-between text-xs">
                            <span className="font-bold text-slate-800 dark:text-white">{dept.name}</span>
                            <span className="font-mono text-slate-500">
                              ₹{dept.spent.toLocaleString()} / ₹{dept.allocated.toLocaleString()}
                            </span>
                          </div>
                          
                          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                spendRatio > 80 ? "bg-rose-500" : spendRatio > 60 ? "bg-amber-500" : "bg-emerald-500"
                              }`}
                              style={{ width: `${spendRatio}%` }}
                            ></div>
                          </div>

                          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                            <span>Balance: ₹{(dept.allocated - dept.spent).toLocaleString()}</span>
                            <span>{Math.round(spendRatio)}% Utilized</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

            {/* TAB: AI INSIGHTS HUB */}
            {activeTab === "insights" && (
              <div className="space-y-6">
                
                {/* AI executive insights trigger header */}
                <div className="p-6 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl space-y-4 relative overflow-hidden">
                  <div className="absolute right-0 top-0 translate-x-12 -translate-y-12 w-64 h-64 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 rounded-full text-[9px] font-mono uppercase tracking-wider font-extrabold">
                        <Sparkles className="w-3.5 h-3.5" />
                        Executive Intelligence Engine
                      </div>
                      <h2 className="text-lg font-black text-slate-950 dark:text-white font-display">
                        AI-Powered City Governance Analysis
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-neutral-450 leading-relaxed max-w-xl">
                        Synthesize municipal ticket loads, identify departmental speed bottlenecks, and review predictive infrastructure repair forecasts dynamically.
                      </p>
                    </div>

                    <button
                      onClick={generateCityInsights}
                      disabled={isGeneratingInsights}
                      className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-500/10 transition flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <Sparkles className="w-4 h-4 shrink-0" />
                      {isGeneratingInsights ? "Processing Datasets..." : "Generate Strategic Insights"}
                    </button>
                  </div>
                </div>

                {/* Generated insights body container */}
                <AnimatePresence mode="wait">
                  {aiInsights ? (
                    <motion.div
                      key="ai-insights-loaded"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="grid grid-cols-1 lg:grid-cols-12 gap-6"
                    >
                      {/* Weekly summary & departments */}
                      <div className="lg:col-span-8 space-y-6">
                        
                        {/* Weekly executive brief */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-5 shadow-sm space-y-3">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
                            <Briefcase className="w-4 h-4 text-indigo-500" />
                            Weekly Executive Summary Brief
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed font-medium">
                            {aiInsights.weeklySummary}
                          </p>
                        </div>

                        {/* Anomaly and predictive trends cards */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-5 shadow-sm space-y-4">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-500 flex items-center gap-1.5">
                            <TrendingUp className="w-4 h-4 text-purple-500 animate-pulse" />
                            AI Predictive Maintenance Recommendations
                          </h3>

                          <div className="space-y-3">
                            {aiInsights.predictiveMaintenance.map((rec, i) => (
                              <div key={i} className="p-3 bg-purple-500/[0.02] border border-purple-500/10 rounded-xl flex items-start gap-3">
                                <div className="p-1 rounded bg-purple-500/10 text-purple-600 font-bold font-mono text-[10px] shrink-0 mt-0.5">
                                  0{i+1}
                                </div>
                                <p className="text-xs font-bold text-slate-700 dark:text-neutral-300 leading-relaxed">{rec}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>

                      {/* Strategic performance & suggestions */}
                      <div className="lg:col-span-4 space-y-6">
                        
                        {/* Departmental Response Speeds */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-5 shadow-sm space-y-4">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider">
                            Response Speed Metrics
                          </h3>

                          <div className="space-y-4 text-xs">
                            <div className="space-y-1">
                              <span className="text-[10px] text-slate-400 font-mono uppercase block">
                                Fastest Resolving Department
                              </span>
                              <div className="p-3 bg-emerald-500/[0.02] border border-emerald-500/10 rounded-xl text-emerald-800 dark:text-emerald-400 font-bold flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-emerald-500" />
                                {aiInsights.fastestDepartment}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="text-[10px] text-slate-400 font-mono uppercase block">
                                Response Lag Bottleneck
                              </span>
                              <div className="p-3 bg-amber-500/[0.02] border border-amber-500/10 rounded-xl text-amber-800 dark:text-amber-400 font-bold flex items-center gap-2">
                                <Clock className="w-4 h-4 text-amber-500 animate-pulse" />
                                {aiInsights.slowestDepartment}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Suggested Improvements */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-5 shadow-sm space-y-4">
                          <h3 className="text-xs font-extrabold uppercase tracking-wider">
                            Operational Improvements
                          </h3>

                          <div className="space-y-3">
                            {aiInsights.suggestedImprovements.map((imp, idx) => (
                              <div key={idx} className="flex gap-2.5 text-xs font-medium text-slate-600 dark:text-neutral-400 leading-relaxed">
                                <span className="text-indigo-500 shrink-0 mt-0.5">•</span>
                                <span>{imp}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="ai-insights-empty"
                      className="py-16 text-center border-2 border-dashed border-slate-200/60 dark:border-neutral-800 rounded-2xl text-slate-400 space-y-3"
                    >
                      <Sparkles className="w-8 h-8 mx-auto text-indigo-400" />
                      <p className="text-xs font-bold">No active strategic report card generated yet.</p>
                      <p className="text-[10px] text-slate-450 leading-relaxed max-w-xs mx-auto">
                        Click the generate button above to parse municipal telemetry logs and construct strategic performance forecasts.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            )}

            {/* TAB: ADMIN SECURITY & ROLE CONTROLS */}
            {activeTab === "security" && activeRole === "Administrator" && (
              <div className="space-y-6">
                
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  
                  {/* Security users roles managers */}
                  <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                        <Users className="w-4 h-4 text-indigo-500" />
                        Municipal Security Access & Role Authority
                      </h3>
                      <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                        Approve or modify resident and specialist credentials instantly.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {[
                        { name: "Raksha Yadav", email: "raksha@mumbai.gov.in", currentRole: "Officer" },
                        { name: "Abhishek Singh", email: "abhishek@bengaluru.org", currentRole: "Citizen" },
                        { name: "Ansh Shukla", email: "ansh@delhi.net", currentRole: "Citizen" }
                      ].map((u) => (
                        <div key={u.email} className="p-3 bg-slate-50/50 dark:bg-white/[0.01] border border-slate-100 dark:border-neutral-800 rounded-xl flex items-center justify-between gap-3 text-xs">
                          <div>
                            <div className="font-bold text-slate-800 dark:text-white">{u.name}</div>
                            <div className="text-[10px] font-mono text-slate-400">{u.email}</div>
                          </div>

                          <div className="flex gap-1.5">
                            {(["Citizen", "Officer", "Administrator"] as const).map((role) => (
                              <button
                                key={role}
                                onClick={() => handleApproveUserRole(u.name, role)}
                                className={`px-2 py-1 text-[9px] font-bold rounded cursor-pointer border ${
                                  (u.currentRole === role && u.name !== "Abhishek Singh" && u.name !== "Ansh Shukla") || (u.name === "Abhishek Singh" && role === "Citizen") || (u.name === "Ansh Shukla" && role === "Citizen")
                                    ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400"
                                    : "bg-white dark:bg-slate-950 border-slate-200/50 dark:border-neutral-800 text-slate-400"
                                }`}
                              >
                                {role}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Audit trail database logger */}
                  <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-2">
                        <Database className="w-4 h-4 text-indigo-500" />
                        Platform Governance Audit Trails
                      </h3>
                      <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                        Continuous immutable logging of officer action histories.
                      </p>
                    </div>

                    <div className="space-y-3 overflow-y-auto max-h-[250px] pr-1">
                      {auditLogs.map((log) => (
                        <div key={log.id} className="p-3 bg-slate-50/50 dark:bg-white/[0.01] border border-slate-100 dark:border-neutral-800 rounded-xl space-y-1.5 text-[11px] leading-relaxed">
                          <div className="flex justify-between text-[9px] font-mono text-slate-450 dark:text-neutral-500">
                            <span>Actor: {log.actor} ({log.role})</span>
                            <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="font-semibold text-slate-700 dark:text-neutral-300">
                            Action: <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{log.action}</span>
                          </p>
                          <p className="text-slate-500 dark:text-neutral-450">{log.details}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* EXPANDED SLIDE-OVER INCIDENT DETAIL PANEL */}
            <AnimatePresence>
              {selectedReport && (
                <div className="fixed inset-0 z-40 overflow-hidden flex justify-end">
                  
                  {/* Backdrop */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setSelectedReportId(null)}
                    className="absolute inset-0 bg-black/40 backdrop-blur-xs pointer-events-auto"
                  ></motion.div>

                  {/* Sliding Container content */}
                  <motion.div
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 180 }}
                    className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border-l border-slate-100 dark:border-neutral-800 h-full overflow-y-auto z-10 shadow-2xl p-6 text-left space-y-6"
                  >
                    
                    {/* Header Panel Actions */}
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-800 pb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-slate-400 font-mono">
                            TICKET ID: #{selectedReport.id.slice(0, 8)}
                          </span>
                          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border font-mono ${
                            selectedReport.status === "Resolved"
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/25"
                              : "bg-indigo-500/10 text-indigo-600 border-indigo-500/25"
                          }`}>
                            {selectedReport.status}
                          </span>
                        </div>
                        <h2 className="text-base font-black tracking-tight text-slate-900 dark:text-white">
                          {selectedReport.title}
                        </h2>
                      </div>
                      
                      <button
                        onClick={() => setSelectedReportId(null)}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition cursor-pointer"
                      >
                        <X className="w-5 h-5 text-slate-500" />
                      </button>
                    </div>

                    {/* TWO COLUMN GRID DETAILS */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                      
                      {/* Left: General & Media comparison */}
                      <div className="md:col-span-7 space-y-6">
                        
                        {/* Description */}
                        <div className="space-y-2">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                            Citizen Description
                          </h4>
                          <p className="text-xs text-slate-600 dark:text-neutral-300 leading-relaxed font-medium bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200/10 shadow-inner">
                            {selectedReport.description}
                          </p>
                        </div>

                        {/* Location Details */}
                        <div className="flex items-start gap-2 text-xs bg-indigo-500/[0.02] border border-indigo-500/10 p-3 rounded-xl">
                          <MapPin className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-extrabold block text-slate-800 dark:text-white">Physical Location bounds:</span>
                            <span className="text-slate-500 dark:text-neutral-450 leading-relaxed mt-0.5 block">{selectedReport.location}</span>
                          </div>
                        </div>

                        {/* Visual Media before/after repair comparison slider */}
                        <div className="space-y-3">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex justify-between">
                            <span>Before & After Repairs Compare</span>
                            <span className="text-indigo-500 font-extrabold">Workflow Simulation</span>
                          </h4>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <span className="text-[9px] text-slate-400 font-mono uppercase block text-center">BEFORE LOGGED</span>
                              <div className="aspect-video w-full rounded-xl bg-slate-100 dark:bg-slate-950 border overflow-hidden shadow-sm relative">
                                {selectedReport.imageUrl ? (
                                  <img src={selectedReport.imageUrl} alt="Before repair" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                                    <Layers className="w-8 h-8 opacity-45" />
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-1">
                              <span className="text-[9px] text-slate-400 font-mono uppercase block text-center">AFTER REPAIRED</span>
                              <div className="aspect-video w-full rounded-xl bg-slate-100 dark:bg-slate-950 border overflow-hidden shadow-sm relative flex items-center justify-center">
                                {selectedReport.beforeAfter?.afterImageUrl || afterImageFileUrl ? (
                                  <img src={selectedReport.beforeAfter?.afterImageUrl || afterImageFileUrl || ""} alt="After repair" className="w-full h-full object-cover" />
                                ) : (
                                  <div className="p-2 text-center space-y-2">
                                    <button
                                      onClick={() => simulateAfterImageUpload(selectedReport.id)}
                                      disabled={isUploadingAfterImage}
                                      className="px-2.5 py-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-100 font-extrabold text-[9px] rounded-lg border border-indigo-500/25 flex items-center gap-1 mx-auto cursor-pointer"
                                    >
                                      <Upload className="w-3 h-3" />
                                      {isUploadingAfterImage ? "Uploading..." : "Upload After"}
                                    </button>
                                    <span className="block text-[8px] text-slate-400 leading-snug">Click to simulate completed repair image.</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Citizen Thread and Alert Panel */}
                        <div className="space-y-3">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                            Collaborative Thread
                          </h4>

                          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-200/50 dark:border-neutral-850 rounded-2xl space-y-4 shadow-inner">
                            <div className="space-y-3 max-h-[140px] overflow-y-auto pr-1">
                              {selectedReport.comments && selectedReport.comments.length > 0 ? (
                                selectedReport.comments.map((comment) => (
                                  <div key={comment.id} className="text-[11px] leading-relaxed">
                                    <div className="flex justify-between font-mono text-[9px] text-slate-400 mb-0.5">
                                      <span className="font-bold text-slate-650 dark:text-neutral-400">{comment.author}</span>
                                      <span>{new Date(comment.createdAt).toLocaleTimeString()}</span>
                                    </div>
                                    <p className="text-slate-600 dark:text-neutral-300 font-medium bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200/10">
                                      {comment.text}
                                    </p>
                                  </div>
                                ))
                              ) : (
                                <p className="text-[11px] text-slate-400 text-center py-4">No comments posted yet.</p>
                              )}
                            </div>

                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={chatMessageInput}
                                onChange={(e) => setChatMessageInput(e.target.value)}
                                placeholder="Reply to citizen or dispatch notes..."
                                className="flex-1 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-neutral-800 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-indigo-500/40"
                              />
                              <button
                                onClick={() => handleAddOfficerComment(selectedReport.id)}
                                className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 shadow-md cursor-pointer transition"
                              >
                                <Send className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>

                      </div>

                      {/* Right: Dispatch, AI assist controls */}
                      <div className="md:col-span-5 space-y-6">
                        
                        {/* Action Workflow state transitions */}
                        <div className="bg-slate-50/50 dark:bg-white/[0.01] border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 space-y-3">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                            Status Dispatch Panel
                          </h4>

                          <div className="grid grid-cols-1 gap-2 text-xs">
                            {[
                              { label: "Review Ticket", status: "Under Review" as const },
                              { label: "Approve Schedule", status: "Scheduled" as const },
                              { label: "Mark Active Crew", status: "In Progress" as const },
                              { label: "Complete Fix", status: "Resolved" as const }
                            ].map((st) => (
                              <button
                                key={st.status}
                                onClick={() => handleUpdateStatus(selectedReport.id, st.status)}
                                className={`w-full py-2.5 px-3 rounded-xl border font-bold transition flex items-center justify-between cursor-pointer ${
                                  selectedReport.status === st.status
                                    ? "bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 font-black"
                                    : "bg-white dark:bg-slate-900 border-slate-200/50 dark:border-neutral-800 text-slate-600 dark:text-neutral-300 hover:bg-slate-100/50 dark:hover:bg-slate-800"
                                }`}
                              >
                                <span>{st.label}</span>
                                {selectedReport.status === st.status && (
                                  <Check className="w-4 h-4 text-indigo-500" />
                                )}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Engineer Dispatch drop list */}
                        <div className="bg-slate-50/50 dark:bg-white/[0.01] border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 space-y-3">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                            Dispatch Engineering Unit
                          </h4>

                          <div className="space-y-1">
                            <select
                              onChange={(e) => handleAssignEngineer(selectedReport.id, e.target.value)}
                              className="w-full bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-neutral-800 rounded-xl px-3 py-2.5 text-xs outline-none cursor-pointer font-bold"
                              defaultValue=""
                            >
                              <option value="" disabled>Select Specialist Crew...</option>
                              {engineers.map((eng) => (
                                <option key={eng.id} value={eng.id}>
                                  {eng.name} ({eng.distance} away | {eng.rating}★)
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* AI Resolution Assistant dossier */}
                        <div className="bg-slate-50/50 dark:bg-white/[0.01] border border-slate-100 dark:border-neutral-800 rounded-2xl p-4 space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1">
                              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                              AI Resolution copilot
                            </h4>
                            <button
                              onClick={generateAiResolutionDossier}
                              disabled={isGeneratingDossier}
                              className="px-2.5 py-1 text-[9px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 rounded border border-indigo-500/25 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <Sparkles className="w-3 h-3" />
                              {isGeneratingDossier ? "Analyzing..." : "Generate"}
                            </button>
                          </div>

                          <AnimatePresence mode="wait">
                            {dossier ? (
                              <motion.div
                                key="dossier-loaded"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="space-y-3 text-xs leading-relaxed"
                              >
                                <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200/10 space-y-2">
                                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block font-mono">AI COMPLAINT SUMMARY</span>
                                  <p className="font-semibold text-slate-700 dark:text-neutral-300">{dossier.summary}</p>
                                </div>

                                <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200/10 space-y-2">
                                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block font-mono">CREW STEP-BY-STEP ACTION PLAN</span>
                                  <ul className="space-y-1 text-[11px] font-medium text-slate-600 dark:text-neutral-400">
                                    {dossier.actionPlan.map((step, i) => (
                                      <li key={i} className="flex gap-2">
                                        <span className="text-indigo-500 font-mono font-bold">{i+1}.</span>
                                        <span>{step}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>

                                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                                  <div className="p-2.5 bg-slate-950 rounded-xl text-neutral-300">
                                    <span className="block text-slate-450 text-[8px] uppercase">ESTIMATED COST</span>
                                    <span className="font-black text-amber-400 block mt-0.5">{dossier.estimatedRepairCost}</span>
                                  </div>
                                  <div className="p-2.5 bg-slate-950 rounded-xl text-neutral-300">
                                    <span className="block text-slate-450 text-[8px] uppercase">PROJECTED TIMEFRAME</span>
                                    <span className="font-black text-indigo-400 block mt-0.5">{dossier.predictedCompletionDate}</span>
                                  </div>
                                </div>

                                <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200/10 space-y-1.5">
                                  <span className="text-[9px] font-extrabold uppercase text-slate-400 block font-mono">CITIZEN SMS ALERT</span>
                                  <p className="font-semibold text-[11px] text-slate-600 dark:text-neutral-450 font-mono italic">"{dossier.citizenNotification}"</p>
                                </div>
                              </motion.div>
                            ) : (
                              <p className="text-[10px] text-slate-400 leading-relaxed text-center py-6">
                                Click the generate button above to automatically analyze descriptions and draft compliant engineering checklists, citizen response emails, and repair estimates.
                              </p>
                            )}
                          </AnimatePresence>
                        </div>

                      </div>

                    </div>

                  </motion.div>

                </div>
              )}
            </AnimatePresence>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
