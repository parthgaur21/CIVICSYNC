export interface RewardAction {
  id: string;
  date: string;
  action: string; // e.g. "Report Submitted", "AI Classification Successful", etc.
  pointsEarned: number;
  badgeEarned?: string;
  levelUp?: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlockedDate?: string;
  icon: string; // Lucide icon identifier
  unlocked: boolean;
}

export interface WeeklyMission {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardPoints: number;
  completed: boolean;
  icon: string;
}

export interface CityGoal {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  category: string;
  icon: string;
}

export interface CivicImpactData {
  id: string; // Matches ResidentUser.id
  points: number;
  reputation: number; // Trust score out of 100 or rating index
  badge: string; // e.g. "Civic Starter", "Active Citizen", etc.
  level: number;
  reportsSubmitted: number;
  reportsVerified: number;
  issuesResolved: number;
  comments: number;
  weeklyRank: number;
  lifetimeRank: number;
  streak: number;
  history: RewardAction[];
  achievements: Achievement[];
  missions: WeeklyMission[];
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  badge: string;
  points: number;
  reputation: number;
  weeklyRank: number;
  monthlyRank: number;
  streak: number;
  avatarColor?: string;
}
