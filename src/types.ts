export type SeverityLevel = "Critical" | "High" | "Medium" | "Low";

export interface Comment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface Verification {
  id: string;
  user: string;
  status: "corroborated" | "disputed";
  notes?: string;
  createdAt: string;
}

export interface BeforeAfterVerification {
  beforeImageUrl: string;
  afterImageUrl?: string;
  isVerifiedFix?: boolean;
  verificationConfidence?: number;
  fixVerifierNote?: string;
}

export interface FraudCheckResult {
  trustStatus: "Passed" | "Suspicious";
  reason: string;
  confidence: number;
}

export interface SafetyAccidentPrediction {
  expectedAccidentsPerWeek: string;
  probability: number;
}

export interface TimelinePrediction {
  inspectionDate: string;
  approvalDate: string;
  repairDate: string;
  completionDate: string;
}

export interface MunicipalityResponse {
  officialReply: string;
  expectedCompletionDays: number;
  assignedOfficer: string;
}

export interface CitizenReputation {
  badge: "Gold Citizen" | "Silver Citizen" | "Active Contributor" | "New Reporter";
  accuracy: number;
  trustScore: number;
  verifiedCount: number;
}

export interface IssueReport {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: SeverityLevel;
  severityExplanation: string;
  department: string;
  complaintText: string;
  location: string;
  imageUrl?: string;
  createdAt: string;
  status: "Reported" | "Under Review" | "Scheduled" | "In Progress" | "Resolved";
  upvotes: number;
  verificationCount: number;
  comments: Comment[];
  verifications: Verification[];

  // Advanced features (all 20 ideas integrated)
  estimatedCostRange?: string;
  costConfidence?: number;
  costReasoning?: string;
  civicImpactScore?: number;
  impactFactors?: string[];
  beforeAfter?: BeforeAfterVerification;
  fraudCheck?: FraudCheckResult;
  safetyAccidentPrediction?: SafetyAccidentPrediction;
  priorityQueueRank?: number;
  municipalityResponse?: MunicipalityResponse;
  timelinePrediction?: TimelinePrediction;
  citizenReputation?: CitizenReputation;
  explainabilityWhy?: string[];
  emergencyNotification?: { isEmergency: boolean; alertMessage: string; affectedRadiusMeters: number };
  qrCodeUrl?: string;
  isOfflineSaved?: boolean;
  translations?: {
    hindi?: string;
    marathi?: string;
    kannada?: string;
  };
  aiEncouragement?: string;
  dynamicPoints?: number;
  dynamicPointsExplanation?: string;
}

export interface ClassificationResult {
  category: string;
  severity: SeverityLevel;
  severityExplanation: string;
  department: string;
  complaintText: string;
  title: string;
  aiEncouragement: string;
  dynamicPoints: number;
  dynamicPointsExplanation: string;

  // New properties parsed directly from advanced Gemini model
  estimatedCostRange: string;
  costConfidence: number;
  costReasoning: string;
  civicImpactScore: number;
  impactFactors: string[];
  fraudCheck: FraudCheckResult;
  safetyAccidentPrediction: SafetyAccidentPrediction;
  priorityQueueRank: number;
  municipalityResponse: MunicipalityResponse;
  timelinePrediction: TimelinePrediction;
  explainabilityWhy: string[];
  emergencyNotification: { isEmergency: boolean; alertMessage: string; affectedRadiusMeters: number };
  translations: {
    hindi: string;
    marathi: string;
    kannada: string;
  };
}

export interface AnalyticsData {
  categoryDistribution: { name: string; value: number }[];
  severityDistribution: { name: string; value: number }[];
  statusTimeline: { date: string; reported: number; resolved: number }[];
  statusCounts: { name: string; value: number }[];
}

export interface ResidentUser {
  id: string;
  name: string;
  email: string;
  ward: string;
  residentCardId: string;
  isMunicipalOfficer?: boolean;
}

