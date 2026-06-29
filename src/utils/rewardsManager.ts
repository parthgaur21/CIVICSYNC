import { CivicImpactData, RewardAction, Achievement, WeeklyMission, LeaderboardEntry } from "../types/rewards";
import confetti from "canvas-confetti";

// Award Point Constants
export const POINT_VALUES = {
  REPORT_SUBMITTED: 50,
  AI_CLASSIFICATION_SUCCESS: 20,
  ISSUE_VERIFIED: 30,
  ISSUE_RESOLVED: 100,
  HELPFUL_COMMENT: 10,
  DAILY_LOGIN: 5,
  INVITE_CITIZEN: 25,
  FIRST_REPORT_BONUS: 100,
  WEEKLY_CHALLENGE: 150,
};

// Level Points
export const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000];

// Badges
export const BADGES = [
  { name: "Civic Starter", min: 0, max: 100, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  { name: "Active Citizen", min: 101, max: 300, color: "text-sky-400 bg-sky-500/10 border-sky-500/20" },
  { name: "Civic Champion", min: 301, max: 700, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" },
  { name: "City Guardian", min: 701, max: 1500, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
  { name: "Smart City Hero", min: 1501, max: Infinity, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20" },
];

export function getBadgeForPoints(points: number): string {
  const badge = BADGES.find((b) => points >= b.min && points <= b.max);
  return badge ? badge.name : "Civic Starter";
}

export function getBadgeColorClass(badgeName: string): string {
  const badge = BADGES.find((b) => b.name === badgeName);
  return badge ? badge.color : "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
}

export function getLevelForPoints(points: number): number {
  let level = 1;
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (points >= LEVEL_THRESHOLDS[i]) {
      level = i + 1;
    }
  }
  return level;
}

export function getXpProgress(points: number) {
  const level = getLevelForPoints(points);
  if (level >= LEVEL_THRESHOLDS.length) {
    return { percent: 100, min: LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1], max: "Max" };
  }
  const min = LEVEL_THRESHOLDS[level - 1];
  const max = LEVEL_THRESHOLDS[level];
  const percent = Math.min(100, Math.max(0, ((points - min) / (max - min)) * 100));
  return { percent, min, max };
}

// Default initial rewards profile
export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: "first_report", title: "First Report", description: "Submit your very first civic incident report", icon: "FileText", unlocked: false },
  { id: "first_verify", title: "First Verified Issue", description: "Vouch for an issue reported by another citizen", icon: "CheckSquare", unlocked: false },
  { id: "reports_10", title: "Active Reporter", description: "Submit 10 civic incident reports", icon: "Award", unlocked: false },
  { id: "reports_50", title: "City Guardian", description: "Submit 50 civic incident reports", icon: "Shield", unlocked: false },
  { id: "reports_100", title: "Community Hero", description: "Submit 100 civic incident reports", icon: "Flame", unlocked: false },
  { id: "verified_contributor", title: "Verified Contributor", description: "Vouch for 5 issues", icon: "UserCheck", unlocked: false },
  { id: "perfect_reporter", title: "Perfect Reporter", description: "Have 5 of your reports resolved by municipal officers", icon: "Sparkles", unlocked: false },
];

export const INITIAL_MISSIONS: WeeklyMission[] = [
  { id: "report_3_potholes", title: "Report 3 Potholes", description: "Flag pothole issues in your neighborhood", progress: 0, target: 3, rewardPoints: POINT_VALUES.WEEKLY_CHALLENGE, completed: false, icon: "Hammer" },
  { id: "verify_5_reports", title: "Verify 5 Reports", description: "Vouch or verify reports filed by others", progress: 0, target: 5, rewardPoints: POINT_VALUES.WEEKLY_CHALLENGE, completed: false, icon: "CheckCircle" },
  { id: "help_10_citizens", title: "Help 10 Citizens", description: "Gain upvotes or comment on 10 citizen queries", progress: 0, target: 10, rewardPoints: POINT_VALUES.WEEKLY_CHALLENGE, completed: false, icon: "Heart" },
  { id: "complete_5_comments", title: "Complete 5 Comments", description: "Leave helpful suggestions on public issues", progress: 0, target: 5, rewardPoints: POINT_VALUES.WEEKLY_CHALLENGE, completed: false, icon: "MessageSquare" },
];

export function getInitialUserData(userId: string): CivicImpactData {
  return {
    id: userId,
    points: 0,
    reputation: 80, // Starts at a solid 80/100 reputation score
    badge: "Civic Starter",
    level: 1,
    reportsSubmitted: 0,
    reportsVerified: 0,
    issuesResolved: 0,
    comments: 0,
    weeklyRank: 12, // Default mock starting rank
    lifetimeRank: 42,
    streak: 1,
    history: [],
    achievements: INITIAL_ACHIEVEMENTS,
    missions: INITIAL_MISSIONS,
  };
}

// Beautiful confetti launcher
export function launchCelebrationConfetti() {
  const duration = 2 * 1000;
  const animationEnd = Date.now() + duration;
  const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

  function randomInRange(min: number, max: number) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function() {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);
    // since particles fall down, start a bit higher than random
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
    confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
  }, 250);
}

// Storage Helpers
export function loadUserRewards(userId: string): CivicImpactData {
  if (!userId) return getInitialUserData("temp");
  const key = `civic_rewards_${userId}`;
  const saved = localStorage.getItem(key);
  if (saved) {
    try {
      const data = JSON.parse(saved) as CivicImpactData;
      // Merge with initial schemas in case new properties were added
      if (!data.achievements) data.achievements = INITIAL_ACHIEVEMENTS;
      if (!data.missions) data.missions = INITIAL_MISSIONS;
      if (!data.history) data.history = [];
      return data;
    } catch (e) {
      console.error("Error parsing saved rewards", e);
    }
  }
  
  // Create first time entry with daily login bonus +5
  const initial = getInitialUserData(userId);
  return awardPointsDirectly(initial, POINT_VALUES.DAILY_LOGIN, "Daily Login", false).updated;
}

export function saveUserRewards(userId: string, data: CivicImpactData) {
  if (!userId) return;
  const key = `civic_rewards_${userId}`;
  localStorage.setItem(key, JSON.stringify(data));
}

// Modify state function to update points and return any notifications that should be shown
export function awardPointsDirectly(
  current: CivicImpactData,
  pointsAwarded: number,
  actionName: string,
  triggerToast: boolean = true
): { updated: CivicImpactData; toasts: string[] } {
  const toasts: string[] = [];
  
  const oldLevel = current.level;
  const oldBadge = current.badge;
  
  const newPoints = current.points + pointsAwarded;
  const newLevel = getLevelForPoints(newPoints);
  const newBadge = getBadgeForPoints(newPoints);
  
  // Track history
  const newHistory: RewardAction = {
    id: "hist-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7),
    date: new Date().toISOString(),
    action: actionName,
    pointsEarned: pointsAwarded,
  };
  
  if (triggerToast) {
    toasts.push(`+${pointsAwarded} Civic Impact Points: ${actionName}`);
  }
  
  if (newLevel > oldLevel) {
    newHistory.levelUp = newLevel;
    toasts.push(`🎉 LEVEL UP! You are now Level ${newLevel}!`);
    setTimeout(() => launchCelebrationConfetti(), 100);
  }
  
  if (newBadge !== oldBadge) {
    newHistory.badgeEarned = newBadge;
    toasts.push(`👑 NEW BADGE UNLOCKED: ${newBadge}!`);
    setTimeout(() => launchCelebrationConfetti(), 150);
  }
  
  // Calculate dynamic reputation score based on contribution activities
  const newReputation = Math.min(100, 80 + Math.floor(current.reportsSubmitted * 1.5) + Math.floor(current.reportsVerified * 2) - Math.floor(current.history.filter(h => h.action.includes("disputed")).length * 5));

  const updated: CivicImpactData = {
    ...current,
    points: newPoints,
    level: newLevel,
    badge: newBadge,
    reputation: newReputation,
    history: [newHistory, ...current.history].slice(0, 50), // keep last 50 histories
  };
  
  return { updated, toasts };
}

// Update specific action metric and trigger related achievements and missions
export function triggerAction(
  userId: string,
  actionType: "submit_report" | "verify_report" | "resolve_report" | "comment" | "invite" | "daily_login",
  dynamicPoints?: number,
  dynamicExplanation?: string
): string[] {
  let userRewards = loadUserRewards(userId);
  let allToasts: string[] = [];
  
  const addPoints = (points: number, name: string) => {
    const { updated, toasts } = awardPointsDirectly(userRewards, points, name);
    userRewards = updated;
    allToasts = [...allToasts, ...toasts];
  };

  // Perform basic additions
  if (actionType === "submit_report") {
    userRewards.reportsSubmitted += 1;
    if (dynamicPoints !== undefined) {
      addPoints(dynamicPoints, dynamicExplanation || "Dynamic Impact Points");
    } else {
      addPoints(POINT_VALUES.REPORT_SUBMITTED, "Report Submitted");
      addPoints(POINT_VALUES.AI_CLASSIFICATION_SUCCESS, "AI Classification Successful");
    }
    
    // First report bonus
    if (userRewards.reportsSubmitted === 1) {
      addPoints(POINT_VALUES.FIRST_REPORT_BONUS, "First Report Bonus");
    }
    
    // Update Missions progress
    userRewards.missions = userRewards.missions.map(mission => {
      if (mission.id === "report_3_potholes" && !mission.completed) {
        const nextProg = mission.progress + 1;
        const comp = nextProg >= mission.target;
        if (comp) {
          setTimeout(() => addPoints(POINT_VALUES.WEEKLY_CHALLENGE, "Weekly Challenge Completed: Potholes"), 50);
        }
        return { ...mission, progress: nextProg, completed: comp };
      }
      return mission;
    });
    
  } else if (actionType === "verify_report") {
    userRewards.reportsVerified += 1;
    addPoints(POINT_VALUES.ISSUE_VERIFIED, "Issue Verified by Community");
    
    // Update Missions progress
    userRewards.missions = userRewards.missions.map(mission => {
      if (mission.id === "verify_5_reports" && !mission.completed) {
        const nextProg = mission.progress + 1;
        const comp = nextProg >= mission.target;
        if (comp) {
          setTimeout(() => addPoints(POINT_VALUES.WEEKLY_CHALLENGE, "Weekly Challenge Completed: Verified 5"), 50);
        }
        return { ...mission, progress: nextProg, completed: comp };
      }
      return mission;
    });
    
  } else if (actionType === "resolve_report") {
    userRewards.issuesResolved += 1;
    addPoints(POINT_VALUES.ISSUE_RESOLVED, "Issue Resolved");
    
  } else if (actionType === "comment") {
    userRewards.comments += 1;
    addPoints(POINT_VALUES.HELPFUL_COMMENT, "Helpful Comment Added");
    
    // Update Missions progress
    userRewards.missions = userRewards.missions.map(mission => {
      if (mission.id === "complete_5_comments" && !mission.completed) {
        const nextProg = mission.progress + 1;
        const comp = nextProg >= mission.target;
        if (comp) {
          setTimeout(() => addPoints(POINT_VALUES.WEEKLY_CHALLENGE, "Weekly Challenge Completed: Comments"), 50);
        }
        return { ...mission, progress: nextProg, completed: comp };
      }
      return mission;
    });
    
  } else if (actionType === "invite") {
    addPoints(POINT_VALUES.INVITE_CITIZEN, "Citizen Invited");
    
  } else if (actionType === "daily_login") {
    // Increment streak
    userRewards.streak += 1;
    addPoints(POINT_VALUES.DAILY_LOGIN, "Daily Login Streak Bonus");
  }

  // Check achievements unlocking
  userRewards.achievements = userRewards.achievements.map((ach) => {
    if (ach.unlocked) return ach;
    
    let shouldUnlock = false;
    if (ach.id === "first_report" && userRewards.reportsSubmitted >= 1) shouldUnlock = true;
    if (ach.id === "first_verify" && userRewards.reportsVerified >= 1) shouldUnlock = true;
    if (ach.id === "reports_10" && userRewards.reportsSubmitted >= 10) shouldUnlock = true;
    if (ach.id === "reports_50" && userRewards.reportsSubmitted >= 50) shouldUnlock = true;
    if (ach.id === "reports_100" && userRewards.reportsSubmitted >= 100) shouldUnlock = true;
    if (ach.id === "verified_contributor" && userRewards.reportsVerified >= 5) shouldUnlock = true;
    if (ach.id === "perfect_reporter" && userRewards.issuesResolved >= 5) shouldUnlock = true;
    
    if (shouldUnlock) {
      allToasts.push(`🏆 Achievement Unlocked: ${ach.title}!`);
      setTimeout(() => launchCelebrationConfetti(), 200);
      return {
        ...ach,
        unlocked: true,
        unlockedDate: new Date().toLocaleDateString(),
      };
    }
    return ach;
  });

  // Re-calculate ranks based on points
  userRewards.weeklyRank = Math.max(1, 15 - Math.floor(userRewards.points / 150));
  userRewards.lifetimeRank = Math.max(1, 55 - Math.floor(userRewards.points / 90));

  saveUserRewards(userId, userRewards);
  return allToasts;
}

// Dynamic Mock Leaderboard data
export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { id: "lead-1", name: "Ramesh Kumar", badge: "Smart City Hero", points: 1840, reputation: 98, weeklyRank: 1, monthlyRank: 1, streak: 12, avatarColor: "from-yellow-400 to-orange-500" },
  { id: "lead-2", name: "Ananya Iyer", badge: "City Guardian", points: 1320, reputation: 95, weeklyRank: 2, monthlyRank: 2, streak: 8, avatarColor: "from-amber-400 to-rose-500" },
  { id: "lead-3", name: "Siddharth Sen", badge: "City Guardian", points: 940, reputation: 92, weeklyRank: 3, monthlyRank: 4, streak: 6, avatarColor: "from-teal-400 to-blue-500" },
  { id: "lead-4", name: "Meera Patel", badge: "Civic Champion", points: 680, reputation: 89, weeklyRank: 4, monthlyRank: 3, streak: 5, avatarColor: "from-purple-400 to-indigo-500" },
  { id: "lead-5", name: "Vikram Malhotra", badge: "Civic Champion", points: 510, reputation: 91, weeklyRank: 5, monthlyRank: 5, streak: 4, avatarColor: "from-fuchsia-400 to-pink-500" },
  { id: "lead-6", name: "Raksha Yadav", badge: "Active Citizen", points: 280, reputation: 87, weeklyRank: 6, monthlyRank: 8, streak: 3, avatarColor: "from-green-400 to-emerald-600" },
  { id: "lead-7", name: "Arjun Reddy", badge: "Active Citizen", points: 210, reputation: 85, weeklyRank: 7, monthlyRank: 6, streak: 2, avatarColor: "from-cyan-400 to-sky-600" },
  { id: "lead-8", name: "Deepika Rao", badge: "Active Citizen", points: 150, reputation: 88, weeklyRank: 8, monthlyRank: 7, streak: 3, avatarColor: "from-blue-400 to-indigo-600" },
  { id: "lead-9", name: "Rohan Das", badge: "Civic Starter", points: 90, reputation: 82, weeklyRank: 9, monthlyRank: 10, streak: 1, avatarColor: "from-amber-400 to-yellow-600" },
  { id: "lead-10", name: "Sneha Nair", badge: "Civic Starter", points: 60, reputation: 84, weeklyRank: 10, monthlyRank: 9, streak: 1, avatarColor: "from-emerald-400 to-teal-500" },
];

export function getLeaderboard(currentUserPoints: number, currentUserName: string, currentUserId: string): LeaderboardEntry[] {
  // Return top 10 contributors, integrating the current user dynamically based on their actual points
  const userBadge = getBadgeForPoints(currentUserPoints);
  const userRep = Math.min(100, 80 + Math.floor(currentUserPoints / 10));
  
  const userEntry: LeaderboardEntry = {
    id: currentUserId,
    name: currentUserName || "You (Citizen)",
    badge: userBadge,
    points: currentUserPoints,
    reputation: userRep,
    weeklyRank: Math.max(1, 15 - Math.floor(currentUserPoints / 150)),
    monthlyRank: Math.max(1, 15 - Math.floor(currentUserPoints / 120)),
    streak: Math.max(1, Math.floor(currentUserPoints / 100) + 1),
    avatarColor: "from-emerald-400 via-teal-500 to-green-600",
  };
  
  // Merge, remove duplicate user entries, and re-sort
  const filteredMock = MOCK_LEADERBOARD.filter(entry => entry.id !== currentUserId && entry.name !== currentUserName);
  const merged = [...filteredMock, userEntry];
  merged.sort((a, b) => b.points - a.points);
  
  // Re-assign rank numbers dynamically
  return merged.map((entry, index) => ({
    ...entry,
    weeklyRank: index + 1,
    monthlyRank: index + 1,
  })).slice(0, 10);
}
