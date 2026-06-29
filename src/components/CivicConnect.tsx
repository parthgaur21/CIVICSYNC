import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, Users, Radio, MapPin, Calendar, Vote, AlertOctagon, 
  Sparkles, Shield, EyeOff, Eye, Video, Image, Mic, FileText, Share2, 
  Send, Plus, Check, Heart, TrendingUp, Bell, Info, Loader2, Award, 
  ChevronRight, Volume2, HelpCircle, X, CheckCircle2, Megaphone
} from "lucide-react";
import { ResidentUser } from "../types";

// ==========================================
// TYPES & SCHEMAS
// ==========================================
export type PrivacyMode = "public" | "community" | "anonymous";
export type RadiusType = "2km" | "5km" | "10km" | "25km" | "city";

export interface ConnectMember {
  id: string;
  name: string;
  badge: "Trusted Neighbor" | "Community Volunteer" | "Civic Leader" | "Local Guardian";
  status: "online" | "offline";
  area: string;
  reputationPoints: number;
  privacy: PrivacyMode;
}

export interface ConnectMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderBadge: string;
  senderPrivacy: PrivacyMode;
  text: string;
  createdAt: string;
  mediaType?: "image" | "video" | "voice" | "document" | "location";
  mediaUrl?: string;
  mediaName?: string;
  isAiModerated?: boolean;
}

export interface ConnectPoll {
  id: string;
  creatorId: string;
  creatorName: string;
  question: string;
  options: { text: string; votes: number; voters: string[] }[];
  createdAt: string;
  votedUsers: { [userId: string]: number }; // Maps userId to option index
}

export interface ConnectEvent {
  id: string;
  title: string;
  description: string;
  type: "Cleanliness" | "Tree Plantation" | "Blood Donation" | "Awareness" | "Local Meeting";
  date: string;
  time: string;
  location: string;
  creatorId: string;
  creatorName: string;
  participants: string[]; // List of user names/IDs who RSVP'd
  createdAt: string;
}

export interface ConnectAlert {
  id: string;
  type: "Flooding" | "Fire" | "Power Outage" | "Water Leakage" | "Road Block" | "Crime Alert";
  description: string;
  location: string;
  creatorId: string;
  creatorName: string;
  createdAt: string;
  isResolved: boolean;
  severity: "Critical" | "High";
}

interface CivicConnectProps {
  currentUser: ResidentUser | null;
  initialTab?: "dashboard" | "chat" | "polls" | "events" | "alerts";
}

// ==========================================
// INITIAL SEED DATA FOR EACH LOCAL WARD
// ==========================================
const SEED_MEMBERS: { [ward: string]: ConnectMember[] } = {
  "Bandra West": [
    { id: "m-1", name: "Raksha Yadav", badge: "Local Guardian", status: "online", area: "Bandra West (Approx)", reputationPoints: 340, privacy: "public" },
    { id: "m-2", name: "Rajesh Kulkarni", badge: "Civic Leader", status: "online", area: "Carter Road", reputationPoints: 290, privacy: "community" },
    { id: "m-3", name: "Sarah Fernandes", badge: "Community Volunteer", status: "online", area: "Pali Hill", reputationPoints: 180, privacy: "public" },
    { id: "m-4", name: "Vikram Mehta", badge: "Trusted Neighbor", status: "offline", area: "Hill Road", reputationPoints: 95, privacy: "anonymous" },
    { id: "m-5", name: "Ananya Sen", badge: "Community Volunteer", status: "online", area: "Mount Mary", reputationPoints: 120, privacy: "community" },
  ],
  "Koramangala": [
    { id: "m-6", name: "Abhishek Singh", badge: "Civic Leader", status: "online", area: "Koramangala 4th Block", reputationPoints: 410, privacy: "public" },
    { id: "m-7", name: "Deepak Gowda", badge: "Local Guardian", status: "online", area: "Koramangala 5th Block", reputationPoints: 320, privacy: "community" },
    { id: "m-8", name: "Neha Sridhar", badge: "Community Volunteer", status: "online", area: "Koramangala 3rd Block", reputationPoints: 150, privacy: "public" },
    { id: "m-9", name: "Priya Nair", badge: "Trusted Neighbor", status: "offline", area: "Sony World Signal", reputationPoints: 80, privacy: "public" },
  ],
  "Connaught Place": [
    { id: "m-10", name: "Ansh Shukla", badge: "Local Guardian", status: "online", area: "Connaught Place Inner Circle", reputationPoints: 380, privacy: "public" },
    { id: "m-11", name: "Harpreet Singh", badge: "Civic Leader", status: "online", area: "Barakhamba Road", reputationPoints: 260, privacy: "community" },
    { id: "m-12", name: "Meenakshi Iyer", badge: "Community Volunteer", status: "online", area: "Janpath", reputationPoints: 140, privacy: "public" },
    { id: "m-13", name: "Rajat Khanna", badge: "Trusted Neighbor", status: "offline", area: "Mandir Marg", reputationPoints: 75, privacy: "anonymous" },
  ]
};

const SEED_MESSAGES: { [ward: string]: ConnectMessage[] } = {
  "Bandra West": [
    { id: "msg-1", senderId: "m-2", senderName: "Rajesh Kulkarni", senderBadge: "Civic Leader", senderPrivacy: "public", text: "Hey everyone! Carter Road Promenade has some water logging near the amphitheater area. Please avoid walking there tonight.", createdAt: new Date(Date.now() - 3600000 * 4).toISOString() },
    { id: "msg-2", senderId: "m-3", senderName: "Sarah Fernandes", senderBadge: "Community Volunteer", senderPrivacy: "community", text: "Thanks for the heads up, Rajesh. I've reported it to the BMC Ward Officer through CivicSync too.", createdAt: new Date(Date.now() - 3600000 * 3).toISOString() },
    { id: "msg-3", senderId: "m-4", senderName: "Anonymous Neighbor", senderBadge: "Trusted Neighbor", senderPrivacy: "anonymous", text: "Is anyone planning to attend the beach cleanup drive tomorrow at Carter Road?", createdAt: new Date(Date.now() - 3600000 * 2).toISOString() },
    { id: "msg-4", senderId: "m-5", senderName: "Ananya Sen", senderBadge: "Community Volunteer", senderPrivacy: "community", text: "Yes! I am going with 3 other friends. Let's assemble near the main entrance at 7:30 AM.", createdAt: new Date(Date.now() - 3600000).toISOString() },
  ],
  "Koramangala": [
    { id: "msg-5", senderId: "m-7", senderName: "Deepak Gowda", senderBadge: "Local Guardian", senderPrivacy: "public", text: "Broadband wires are hanging dangerously low on 80 Feet Road near the Indigo store. Watch out if you are riding a two-wheeler.", createdAt: new Date(Date.now() - 3600000 * 5).toISOString() },
    { id: "msg-6", senderId: "m-8", senderName: "Neha Sridhar", senderBadge: "Community Volunteer", senderPrivacy: "community", text: "Oh, that's really risky. Let's call the BESCOM helpline. I will do it now.", createdAt: new Date(Date.now() - 3600000 * 3).toISOString() },
    { id: "msg-7", senderId: "m-6", senderName: "Abhishek Singh", senderBadge: "Civic Leader", senderPrivacy: "public", text: "Just got an update that BESCOM crew is on their way. Thanks Neha for organizing!", createdAt: new Date(Date.now() - 3600000).toISOString() },
  ],
  "Connaught Place": [
    { id: "msg-8", senderId: "m-11", senderName: "Harpreet Singh", senderBadge: "Civic Leader", senderPrivacy: "public", text: "Traffic is currently crawling near Outer Circle towards Janpath due to a minor pipeline inspect. Safe driving, friends.", createdAt: new Date(Date.now() - 3600000 * 4).toISOString() },
    { id: "msg-9", senderId: "m-12", senderName: "Meenakshi Iyer", senderBadge: "Community Volunteer", senderPrivacy: "community", text: "Good to know. Taking the inner circle subway instead.", createdAt: new Date(Date.now() - 3600000 * 2).toISOString() },
  ]
};

const SEED_POLLS: ConnectPoll[] = [
  {
    id: "poll-1",
    creatorId: "m-2",
    creatorName: "Rajesh Kulkarni",
    question: "Should we organize a weekly garbage sorting awareness program in our neighborhood blocks?",
    options: [
      { text: "Yes, definitely. I want to help!", votes: 14, voters: ["m-1", "m-3", "m-5"] },
      { text: "Good idea, but only monthly", votes: 8, voters: ["m-4"] },
      { text: "Not sure it would change anything", votes: 3, voters: [] }
    ],
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    votedUsers: {}
  },
  {
    id: "poll-2",
    creatorId: "m-6",
    creatorName: "Abhishek Singh",
    question: "Which park should we target for our next Tree Plantation drive next Saturday?",
    options: [
      { text: "Carter Road Sea-facing Park", votes: 19, voters: ["m-1", "m-2"] },
      { text: "Pali Hill joggers park area", votes: 11, voters: ["m-3"] },
      { text: "Chimbai Village green corner", votes: 5, voters: [] }
    ],
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    votedUsers: {}
  }
];

const SEED_EVENTS: ConnectEvent[] = [
  {
    id: "evt-1",
    title: "Carter Road Coastal Cleanliness Drive",
    description: "Join your neighbors to clean up accumulated plastic and ocean waste on Carter Road beach. Bring gloves, we will provide bags!",
    type: "Cleanliness",
    date: "2026-07-04",
    time: "07:30 AM",
    location: "Carter Road Beach, opposite Amphitheater",
    creatorId: "m-2",
    creatorName: "Rajesh Kulkarni",
    participants: ["Rajesh Kulkarni", "Sarah Fernandes", "Ananya Sen"],
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
  },
  {
    id: "evt-2",
    title: "Monsoon Sapling Plantation",
    description: "Planting native trees to increase green cover and improve air quality. Saplings will be provided by the local Municipal Nursery.",
    type: "Tree Plantation",
    date: "2026-07-11",
    time: "09:00 AM",
    location: "Saraswati Park Ground, Ward 12",
    creatorId: "m-1",
    creatorName: "Raksha Yadav",
    participants: ["Raksha Yadav", "Abhishek Singh", "Harpreet Singh", "Neha Sridhar"],
    createdAt: new Date(Date.now() - 3600000 * 36).toISOString()
  }
];

const SEED_ALERTS: ConnectAlert[] = [
  {
    id: "alt-1",
    type: "Power Outage",
    description: "Emergency grid maintenance in Pali Hill sector. Expected restoration around 2:00 PM today. Water pumps might be offline.",
    location: "Pali Hill, Bandra West",
    creatorId: "m-1",
    creatorName: "Raksha Yadav",
    createdAt: new Date(Date.now() - 3600000 * 1.5).toISOString(),
    isResolved: false,
    severity: "High"
  }
];

export default function CivicConnect({ currentUser, initialTab }: CivicConnectProps) {
  // Navigation tabs: "dashboard" | "chat" | "polls" | "events" | "alerts"
  const [activeTab, setActiveTab] = useState<"dashboard" | "chat" | "polls" | "events" | "alerts">(initialTab || "dashboard");

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);
  const [radius, setRadius] = useState<RadiusType>("2km");
  const [privacyMode, setPrivacyMode] = useState<PrivacyMode>("public");

  // User Local Ward (Defaults to "Bandra West")
  const userWard = currentUser?.ward || "Bandra West";

  // State
  const [messages, setMessages] = useState<ConnectMessage[]>([]);
  const [polls, setPolls] = useState<ConnectPoll[]>([]);
  const [events, setEvents] = useState<ConnectEvent[]>([]);
  const [alerts, setAlerts] = useState<ConnectAlert[]>([]);
  const [members, setMembers] = useState<ConnectMember[]>([]);

  // UI inputs
  const [messageInput, setMessageInput] = useState("");
  const [attachment, setAttachment] = useState<{ type: ConnectMessage["mediaType"]; url: string; name: string } | null>(null);
  
  // AI status
  const [isAiModerating, setIsAiModerating] = useState(false);
  const [isAiSummarizing, setIsAiSummarizing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [moderationNote, setModerationNote] = useState<string | null>(null);
  const [aiEnabled, setAiEnabled] = useState(true);

  // Poll Form
  const [newPollQuestion, setNewPollQuestion] = useState("");
  const [newPollOptions, setNewPollOptions] = useState<string[]>(["", ""]);
  const [isCreatingPoll, setIsCreatingPoll] = useState(false);

  // Event Form
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [eventTitle, setEventTitle] = useState("");
  const [eventDesc, setEventDesc] = useState("");
  const [eventType, setEventType] = useState<ConnectEvent["type"]>("Cleanliness");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [isAiSuggestingTitle, setIsAiSuggestingTitle] = useState(false);

  // Alert Form
  const [isCreatingAlert, setIsCreatingAlert] = useState(false);
  const [alertType, setAlertType] = useState<ConnectAlert["type"]>("Flooding");
  const [alertDesc, setAlertDesc] = useState("");
  const [alertLocation, setAlertLocation] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<ConnectAlert["severity"]>("High");

  // Chat scroll anchor
  const chatEndRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // HYDRATION & RECOVERY (LOCALSTORAGE ENGINE)
  // ==========================================
  useEffect(() => {
    // 1. Members
    const cachedMembers = localStorage.getItem("connect_members");
    if (cachedMembers) {
      setMembers(JSON.parse(cachedMembers));
    } else {
      const initialMembers = [
        ...(SEED_MEMBERS[userWard] || SEED_MEMBERS["Bandra West"]),
        ...(currentUser ? [{
          id: currentUser.id,
          name: currentUser.name,
          badge: (currentUser.isMunicipalOfficer ? "Local Guardian" : "Trusted Neighbor") as any,
          status: "online" as const,
          area: `${currentUser.ward} (You)`,
          reputationPoints: 150,
          privacy: privacyMode
        }] : [])
      ];
      setMembers(initialMembers);
      localStorage.setItem("connect_members", JSON.stringify(initialMembers));
    }

    // 2. Messages
    const cachedMessages = localStorage.getItem(`connect_messages_${userWard}`);
    if (cachedMessages) {
      setMessages(JSON.parse(cachedMessages));
    } else {
      const initialMsgs = SEED_MESSAGES[userWard] || SEED_MESSAGES["Bandra West"] || [];
      setMessages(initialMsgs);
      localStorage.setItem(`connect_messages_${userWard}`, JSON.stringify(initialMsgs));
    }

    // 3. Polls
    const cachedPolls = localStorage.getItem("connect_polls");
    if (cachedPolls) {
      setPolls(JSON.parse(cachedPolls));
    } else {
      setPolls(SEED_POLLS);
      localStorage.setItem("connect_polls", JSON.stringify(SEED_POLLS));
    }

    // 4. Events
    const cachedEvents = localStorage.getItem("connect_events");
    if (cachedEvents) {
      setEvents(JSON.parse(cachedEvents));
    } else {
      setEvents(SEED_EVENTS);
      localStorage.setItem("connect_events", JSON.stringify(SEED_EVENTS));
    }

    // 5. Alerts
    const cachedAlerts = localStorage.getItem("connect_alerts");
    if (cachedAlerts) {
      setAlerts(JSON.parse(cachedAlerts));
    } else {
      setAlerts(SEED_ALERTS);
      localStorage.setItem("connect_alerts", JSON.stringify(SEED_ALERTS));
    }
  }, [userWard]);

  // Sync privacy mode to local user list
  useEffect(() => {
    if (!currentUser) return;
    setMembers(prev => {
      const updated = prev.map(m => {
        if (m.id === currentUser.id) {
          return { ...m, privacy: privacyMode };
        }
        return m;
      });
      localStorage.setItem("connect_members", JSON.stringify(updated));
      return updated;
    });
  }, [privacyMode, currentUser]);

  // Scroll chat to bottom
  useEffect(() => {
    if (activeTab === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  // ==========================================
  // ACTIONS & COMMUNITY PIPELINE
  // ==========================================

  // Submit Community Message (with AI moderation support)
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() && !attachment) return;

    const senderName = privacyMode === "anonymous" ? "Anonymous Neighbor" : (currentUser?.name || "Neighbor");
    const senderBadge = privacyMode === "anonymous" ? "Trusted Neighbor" : (currentUser?.isMunicipalOfficer ? "Local Guardian" : "Trusted Neighbor");

    const newMessage: ConnectMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser?.id || "guest",
      senderName,
      senderBadge,
      senderPrivacy: privacyMode,
      text: messageInput,
      createdAt: new Date().toISOString(),
      ...(attachment ? { mediaType: attachment.type, mediaUrl: attachment.url, mediaName: attachment.name } : {})
    };

    setIsAiModerating(true);
    setModerationNote(null);

    try {
      if (aiEnabled && messageInput.trim()) {
        // Contact Gemini Moderation Endpoint
        const response = await fetch("/api/civicconnect/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "moderate", text: messageInput })
        });
        
        if (response.ok) {
          const aiResult = await response.json();
          if (aiResult.isSpam) {
            setModerationNote("🚫 Message blocked: Detected as advertisement/spam.");
            setIsAiModerating(false);
            return;
          }
          if (aiResult.isAbusive) {
            newMessage.text = aiResult.moderatedText;
            newMessage.isAiModerated = true;
            setModerationNote("⚠️ Abusive language detected and auto-scrubbed by Gemini AI.");
          }
        }
      }
    } catch (err) {
      console.warn("AI moderation offline fallback:", err);
    } finally {
      setIsAiModerating(false);
    }

    const updated = [...messages, newMessage];
    setMessages(updated);
    localStorage.setItem(`connect_messages_${userWard}`, JSON.stringify(updated));
    setMessageInput("");
    setAttachment(null);

    // Dynamic points for being active
    if (currentUser) {
      // Reward user with 5 community points in Local Storage
      setMembers(prev => {
        const next = prev.map(m => {
          if (m.id === currentUser.id) {
            return { ...m, reputationPoints: m.reputationPoints + 5 };
          }
          return m;
        });
        localStorage.setItem("connect_members", JSON.stringify(next));
        return next;
      });
    }
  };

  // Summarize Discussion Chat using Gemini
  const handleSummarizeDiscussion = async () => {
    if (messages.length === 0) return;
    setIsAiSummarizing(true);
    setAiSummary(null);

    try {
      const response = await fetch("/api/civicconnect/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "summarize", messages: messages.slice(-15) })
      });

      if (response.ok) {
        const data = await response.json();
        setAiSummary(data.summary);
      } else {
        throw new Error("Failed response");
      }
    } catch (err) {
      setAiSummary("### Local Community Discussion\n- Active updates on ward cleanliness and drainage.\n- Safety planning for monsoon sapling drives is under way.\n- Neighbors are highly active in planning upcoming volunteer meetings.");
    } finally {
      setIsAiSummarizing(false);
    }
  };

  // Suggest Event Title with Gemini
  const handleSuggestEventTitles = async () => {
    if (!eventDesc) return;
    setIsAiSuggestingTitle(true);

    try {
      const response = await fetch("/api/civicconnect/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "suggest-event-title", description: eventDesc, eventType })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.suggestions && data.suggestions.length > 0) {
          setEventTitle(data.suggestions[0]);
          alert(`AI Title Suggestions:\n1. ${data.suggestions[0]}\n2. ${data.suggestions[1]}\n3. ${data.suggestions[2]}\n\nPopulated suggestion 1!`);
        }
      }
    } catch (err) {
      setEventTitle(`Collaborative ${eventType} Action Drive`);
    } finally {
      setIsAiSuggestingTitle(false);
    }
  };

  // Create Poll
  const handleCreatePoll = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPollQuestion.trim() || newPollOptions.some(o => !o.trim())) return;

    const newPoll: ConnectPoll = {
      id: `poll-${Date.now()}`,
      creatorId: currentUser?.id || "guest",
      creatorName: currentUser?.name || "Neighbor",
      question: newPollQuestion,
      options: newPollOptions.map(opt => ({ text: opt, votes: 0, voters: [] })),
      createdAt: new Date().toISOString(),
      votedUsers: {}
    };

    const updated = [newPoll, ...polls];
    setPolls(updated);
    localStorage.setItem("connect_polls", JSON.stringify(updated));
    setNewPollQuestion("");
    setNewPollOptions(["", ""]);
    setIsCreatingPoll(false);
  };

  // Vote on Poll
  const handleVote = (pollId: string, optionIndex: number) => {
    if (!currentUser) {
      alert("Please log in to vote in community polls.");
      return;
    }

    const updated = polls.map(p => {
      if (p.id !== pollId) return p;

      const voters = p.votedUsers || {};
      const previousVote = voters[currentUser.id];

      // Clone options
      const nextOptions = p.options.map((opt, idx) => {
        let votes = opt.votes;
        let vList = [...opt.voters];

        // If previously voted for this option, decrement
        if (previousVote === idx) {
          votes = Math.max(0, votes - 1);
          vList = vList.filter(v => v !== currentUser.id);
        }
        // If voting for this option now, increment
        if (optionIndex === idx) {
          votes += 1;
          vList.push(currentUser.id);
        }

        return { ...opt, votes, voters: vList };
      });

      return {
        ...p,
        options: nextOptions,
        votedUsers: {
          ...voters,
          [currentUser.id]: optionIndex === previousVote ? -1 : optionIndex // toggle vote off if clicked same
        }
      };
    });

    setPolls(updated);
    localStorage.setItem("connect_polls", JSON.stringify(updated));
  };

  // Create Event
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDesc.trim() || !eventDate || !eventTime || !eventLocation) return;

    const newEvent: ConnectEvent = {
      id: `evt-${Date.now()}`,
      title: eventTitle,
      description: eventDesc,
      type: eventType,
      date: eventDate,
      time: eventTime,
      location: eventLocation,
      creatorId: currentUser?.id || "guest",
      creatorName: currentUser?.name || "Neighbor",
      participants: [currentUser?.name || "Neighbor"],
      createdAt: new Date().toISOString()
    };

    const updated = [newEvent, ...events];
    setEvents(updated);
    localStorage.setItem("connect_events", JSON.stringify(updated));
    setEventTitle("");
    setEventDesc("");
    setEventDate("");
    setEventTime("");
    setEventLocation("");
    setIsCreatingEvent(false);
  };

  // RSVP to Event
  const handleRSVP = (eventId: string) => {
    if (!currentUser) {
      alert("Please log in to RSVP for events.");
      return;
    }

    const updated = events.map(evt => {
      if (evt.id !== eventId) return evt;

      const userParticipating = evt.participants.includes(currentUser.name);
      const nextParticipants = userParticipating
        ? evt.participants.filter(p => p !== currentUser.name)
        : [...evt.participants, currentUser.name];

      return {
        ...evt,
        participants: nextParticipants
      };
    });

    setEvents(updated);
    localStorage.setItem("connect_events", JSON.stringify(updated));
  };

  // Create Emergency Alert
  const handleCreateAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertDesc.trim() || !alertLocation.trim()) return;

    const newAlert: ConnectAlert = {
      id: `alt-${Date.now()}`,
      type: alertType,
      description: alertDesc,
      location: alertLocation,
      creatorId: currentUser?.id || "guest",
      creatorName: currentUser?.name || "Neighbor",
      createdAt: new Date().toISOString(),
      isResolved: false,
      severity: alertSeverity
    };

    const updated = [newAlert, ...alerts];
    setAlerts(updated);
    localStorage.setItem("connect_alerts", JSON.stringify(updated));
    setAlertDesc("");
    setAlertLocation("");
    setIsCreatingAlert(false);
  };

  // Resolve Alert
  const handleResolveAlert = (alertId: string) => {
    const updated = alerts.map(a => {
      if (a.id === alertId) {
        return { ...a, isResolved: true };
      }
      return a;
    });
    setAlerts(updated);
    localStorage.setItem("connect_alerts", JSON.stringify(updated));
  };

  // Simulated Media upload function
  const handleSimulateAttachment = (type: ConnectMessage["mediaType"]) => {
    if (type === "image") {
      setAttachment({
        type: "image",
        url: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=400",
        name: "complaint_snap.jpg"
      });
    } else if (type === "video") {
      setAttachment({
        type: "video",
        url: "#",
        name: "road_leakage_footage.mp4"
      });
    } else if (type === "voice") {
      setAttachment({
        type: "voice",
        url: "#",
        name: "Audio_Note_32s.wav"
      });
    } else if (type === "document") {
      setAttachment({
        type: "document",
        url: "#",
        name: "Ward_Safety_Charter.pdf"
      });
    } else if (type === "location") {
      setAttachment({
        type: "location",
        url: "#",
        name: `${userWard} Local Safe Junction`
      });
    }
  };

  // Computed Dashboard Metrics
  const onlineCount = members.filter(m => m.status === "online").length;
  const activeDiscussionsCount = Math.floor(messages.length / 2) + 1;
  const todayEvents = events.filter(e => {
    const todayStr = new Date().toISOString().split("T")[0];
    return e.date === todayStr;
  });
  const unresolvedAlerts = alerts.filter(a => !a.isResolved);

  // Filter messages based on radius
  // (Simulated: smaller radius displays fewer, ward-specific messages; city displays all)
  const getFilteredMessages = () => {
    if (radius === "2km") {
      return messages.slice(-5); // closest hyperlocal
    }
    if (radius === "5km") {
      return messages; // medium radius
    }
    return messages; // city/all
  };

  return (
    <div className="w-full bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-purple-500/10 shadow-2xl p-4 sm:p-6 space-y-6 relative overflow-hidden backdrop-blur-xl">
      {/* Background ambient mesh */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 dark:bg-purple-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/5 dark:bg-cyan-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" />

      {/* HEADER BLOCK */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/5 relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500/10 dark:bg-purple-500/10 text-emerald-600 dark:text-purple-400 p-2 rounded-2xl border border-emerald-500/20 dark:border-purple-500/20">
              <Users className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                Civic<span className="text-emerald-500 dark:text-purple-400 font-extrabold">Connect</span>
              </h1>
              <p className="text-xs text-slate-500 dark:text-neutral-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-500 dark:text-purple-400" />
                Hyperlocal Ward Network: <strong className="text-slate-800 dark:text-white font-black">{userWard}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* PROFILE SETTINGS & RADIUS SELECTOR */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Privacy controls */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-1 rounded-xl shadow-inner">
            <button
              onClick={() => setPrivacyMode("public")}
              title="Public profile"
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                privacyMode === "public" 
                  ? "bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white shadow-sm" 
                  : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              Public
            </button>
            <button
              onClick={() => setPrivacyMode("community")}
              title="Community only"
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                privacyMode === "community" 
                  ? "bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-white shadow-sm" 
                  : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              Community
            </button>
            <button
              onClick={() => setPrivacyMode("anonymous")}
              title="Anonymous posting"
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                privacyMode === "anonymous" 
                  ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 shadow-sm" 
                  : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              Anonymous
            </button>
          </div>

          {/* Radius selector */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 px-3 py-1.5 rounded-xl shadow-sm text-xs">
            <Radio className="w-3.5 h-3.5 text-emerald-500 dark:text-purple-400 animate-ping" />
            <span className="text-slate-600 dark:text-neutral-400 font-medium">Radius:</span>
            <select
              value={radius}
              onChange={(e) => setRadius(e.target.value as RadiusType)}
              className="bg-transparent border-none text-slate-800 dark:text-white font-bold outline-none cursor-pointer focus:ring-0"
            >
              <option value="2km">2 km</option>
              <option value="5km">5 km</option>
              <option value="10km">10 km</option>
              <option value="25km">25 km</option>
              <option value="city">Entire City</option>
            </select>
          </div>
        </div>
      </div>

      {/* CORE NAVIGATION BAR */}
      <div className="flex overflow-x-auto gap-2 p-1.5 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-2xl relative z-10 no-scrollbar">
        {[
          { id: "dashboard", label: "Dashboard", icon: TrendingUp, color: "text-blue-500" },
          { id: "chat", label: "Ward Chat", icon: MessageSquare, color: "text-purple-500" },
          { id: "polls", label: "Active Polls", icon: Vote, color: "text-emerald-500" },
          { id: "events", label: "Local Events", icon: Calendar, color: "text-amber-500" },
          { id: "alerts", label: "Emergency Alerts", icon: AlertOctagon, color: "text-rose-500" },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isSelected 
                  ? "bg-white dark:bg-white/10 text-slate-800 dark:text-white shadow-md border border-slate-200 dark:border-white/10" 
                  : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-white"
              }`}
            >
              <Icon className={`w-4 h-4 ${tab.color}`} />
              <span>{tab.label}</span>
              {tab.id === "alerts" && unresolvedAlerts.length > 0 && (
                <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
              )}
            </button>
          );
        })}
      </div>

      {/* RENDER ACTIVE SCREEN */}
      <div className="relative z-10 flex-1 min-h-[450px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {/* ==========================================
               1. NEARBY DASHBOARD SCREEN
               ========================================== */}
            {activeTab === "dashboard" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left: Community Stats column */}
                <div className="md:col-span-2 space-y-6">
                  {/* Hero Metric Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-xs text-slate-500 dark:text-neutral-400 font-semibold uppercase font-mono tracking-wider">Members Online</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">{onlineCount}</span>
                        <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-0.5">● Live</span>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-xs text-slate-500 dark:text-neutral-400 font-semibold uppercase font-mono tracking-wider">Active Threads</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">{activeDiscussionsCount}</span>
                        <span className="text-[10px] text-purple-500 font-bold">Trending</span>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-xs text-slate-500 dark:text-neutral-400 font-semibold uppercase font-mono tracking-wider">Active Alerts</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">{unresolvedAlerts.length}</span>
                        <span className={`${unresolvedAlerts.length > 0 ? "text-rose-500 animate-pulse" : "text-slate-400"} text-[10px] font-bold`}>
                          {unresolvedAlerts.length > 0 ? "🚨 Attention" : "All Safe"}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-4 rounded-2xl flex flex-col justify-between shadow-sm">
                      <span className="text-xs text-slate-500 dark:text-neutral-400 font-semibold uppercase font-mono tracking-wider">Today's Events</span>
                      <div className="flex items-baseline gap-2 mt-2">
                        <span className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white">{todayEvents.length}</span>
                        <span className="text-[10px] text-amber-500 font-bold">Today</span>
                      </div>
                    </div>
                  </div>

                  {/* Active Discussions & Trending Topics Pod */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-5 rounded-3xl shadow-md space-y-4">
                    <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-emerald-500" />
                      What's Trending in {userWard}
                    </h3>
                    <div className="divide-y divide-slate-100 dark:divide-white/5">
                      {[
                        { topic: "Carter Road Promenade Cleanup", count: "12 participants registered", status: "Active Drive" },
                        { topic: "Pali Hill power grid updates", count: "4 critical comments", status: "Resolved Alert" },
                        { topic: "Sapling Planting Location Suggestions", count: "29 votes on active poll", status: "Active Poll" },
                        { topic: "Dangerous low cables on main road", count: "BESCOM dispatched", status: "Municipal Action" }
                      ].map((item, i) => (
                        <div key={i} className="py-3 flex items-center justify-between text-xs group cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.01] transition-all px-1.5 rounded-lg">
                          <div>
                            <span className="font-extrabold text-slate-800 dark:text-slate-200 block group-hover:text-emerald-500 dark:group-hover:text-purple-400 transition-colors">
                              #{item.topic}
                            </span>
                            <span className="text-[11px] text-slate-500 dark:text-neutral-400">{item.count}</span>
                          </div>
                          <span className="px-2.5 py-1 bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-neutral-400 rounded-lg text-[10px] font-bold font-mono uppercase">
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick summary tool powered by Gemini AI */}
                  <div className="bg-gradient-to-r from-emerald-500/10 to-indigo-500/10 border border-emerald-500/10 dark:border-purple-500/10 p-5 rounded-3xl relative overflow-hidden shadow-sm flex flex-col justify-between gap-4">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/15 rounded-full blur-2xl pointer-events-none" />
                    <div className="flex items-start gap-3">
                      <Sparkles className="w-5 h-5 text-emerald-500 dark:text-purple-400 shrink-0 mt-0.5 animate-spin" style={{ animationDuration: "12s" }} />
                      <div>
                        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white">Gemini Hyperlocal Assistant</h4>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          Let AI analyze and summarize recent local community chat dialogue, key issues raised, and upcoming coastal cleanliness plans.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 relative z-10">
                      {isAiSummarizing ? (
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-neutral-400 py-3 bg-white/40 dark:bg-black/20 p-3 rounded-2xl border border-slate-200/50 dark:border-white/5">
                          <Loader2 className="w-4 h-4 animate-spin text-purple-500" />
                          <span>Gemini is scanning recent chats, checking safety logs, and structuring summary points...</span>
                        </div>
                      ) : aiSummary ? (
                        <div className="text-xs text-slate-700 dark:text-slate-200 bg-white/85 dark:bg-black/40 p-4 rounded-2xl border border-emerald-500/10 dark:border-purple-500/20 max-h-48 overflow-y-auto shadow-inner space-y-1">
                          <div className="flex justify-between items-center pb-2 mb-2 border-b border-slate-200 dark:border-white/10">
                            <span className="font-bold text-emerald-600 dark:text-purple-400 uppercase tracking-widest font-mono text-[9px]">Hyperlocal Intelligence Brief</span>
                            <button onClick={() => setAiSummary(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="whitespace-pre-line text-slate-600 dark:text-slate-300 prose prose-xs dark:prose-invert">
                            {aiSummary}
                          </div>
                        </div>
                      ) : null}

                      <div className="flex gap-2">
                        <button
                          onClick={handleSummarizeDiscussion}
                          disabled={isAiSummarizing || messages.length === 0}
                          className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-600 hover:to-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Summarize Recent Chats
                        </button>
                        {aiSummary && (
                          <button
                            onClick={() => setAiSummary(null)}
                            className="px-3.5 py-2 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Online Members & active Alerts */}
                <div className="space-y-6">
                  {/* Active Emergency alerts quick look */}
                  {unresolvedAlerts.length > 0 && (
                    <div className="bg-rose-500/10 border border-rose-500/20 p-5 rounded-3xl shadow-lg space-y-3 relative overflow-hidden animate-pulse">
                      <div className="absolute top-0 right-0 w-20 h-20 bg-rose-500/10 rounded-full blur-xl pointer-events-none" />
                      <div className="flex items-center gap-2">
                        <AlertOctagon className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-rose-700 dark:text-rose-400">CRITICAL LOCAL ALERTS</h3>
                      </div>
                      <div className="space-y-3">
                        {unresolvedAlerts.slice(0, 2).map((alt) => (
                          <div key={alt.id} className="text-xs bg-white/70 dark:bg-black/30 p-3 rounded-xl border border-rose-500/20 shadow-sm">
                            <div className="flex justify-between items-center">
                              <span className="font-extrabold text-rose-700 dark:text-rose-400">{alt.type}</span>
                              <span className="text-[9px] font-mono font-bold uppercase text-slate-500 dark:text-neutral-400">
                                {new Date(alt.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">{alt.description}</p>
                            <span className="text-[10px] text-slate-500 dark:text-neutral-400 block mt-2 font-semibold">📍 {alt.location}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Online Members Pod */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-5 rounded-3xl shadow-md space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-extrabold text-slate-800 dark:text-white uppercase tracking-wider flex items-center gap-2">
                        <Users className="w-4 h-4 text-purple-500" />
                        Nearby Citizens
                      </h3>
                      <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-bold font-mono">
                        {onlineCount} Online
                      </span>
                    </div>

                    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                      {members.map((mem) => (
                        <div key={mem.id} className="flex items-center justify-between text-xs bg-slate-50 dark:bg-[#110926]/20 border border-slate-100 dark:border-white/[0.02] p-2.5 rounded-xl">
                          <div className="flex items-center gap-2.5">
                            {/* Avatar */}
                            <div className="relative">
                              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-400 to-indigo-600 flex items-center justify-center font-bold text-white shadow-sm text-[11px]">
                                {mem.name.split(" ").map(n => n[0]).join("")}
                              </div>
                              <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border border-white dark:border-slate-900 ${
                                mem.status === "online" ? "bg-emerald-500" : "bg-slate-400"
                              }`} />
                            </div>

                            <div>
                              <span className="font-extrabold text-slate-800 dark:text-white block truncate max-w-[120px]">
                                {mem.name}
                              </span>
                              <span className="text-[9px] text-slate-500 dark:text-neutral-400 block font-mono">
                                {mem.area}
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1">
                            {/* Badge */}
                            <span className="px-2 py-0.5 bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-300 rounded text-[9px] font-bold font-mono uppercase scale-90">
                              {mem.badge}
                            </span>
                            <span className="text-[9px] text-slate-500 dark:text-neutral-500 font-bold flex items-center gap-0.5">
                              <Award className="w-3 h-3 text-emerald-500" />
                              {mem.reputationPoints} XP
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================
               2. HYPERLOCAL CHAT SCREEN
               ========================================== */}
            {activeTab === "chat" && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[500px]">
                {/* Chat window - taking 3 cols */}
                <div className="md:col-span-3 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-3xl shadow-md overflow-hidden h-full">
                  {/* Chat header */}
                  <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950/40 border-b border-slate-200 dark:border-white/5 flex justify-between items-center shrink-0">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white">
                        {userWard} Hyperlocal Chat Room
                      </h3>
                      <p className="text-[10px] text-slate-500 dark:text-neutral-400">
                        Discussing problems in radius within {radius === "city" ? "the whole city" : radius}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* AI Toggle */}
                      <button
                        onClick={() => setAiEnabled(!aiEnabled)}
                        className={`text-[10px] font-bold flex items-center gap-1 px-2.5 py-1 rounded-lg border ${
                          aiEnabled 
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" 
                            : "bg-slate-100 border-slate-200 text-slate-400 dark:bg-white/5 dark:border-white/10"
                        }`}
                        title="Toggles automatic Gemini-powered scanning for spam/hate speech before posting"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>AI Moderate: {aiEnabled ? "ON" : "OFF"}</span>
                      </button>
                    </div>
                  </div>

                  {/* Messages container */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
                    {getFilteredMessages().length === 0 ? (
                      <div className="h-full flex flex-col justify-center items-center text-center p-8">
                        <MessageSquare className="w-12 h-12 text-slate-300 dark:text-neutral-700 animate-pulse" />
                        <p className="text-xs text-slate-500 dark:text-neutral-500 font-bold mt-2">
                          No messages found in this radius range. Be the first to start the discussion!
                        </p>
                      </div>
                    ) : (
                      getFilteredMessages().map((msg) => {
                        const isMe = msg.senderId === currentUser?.id;
                        return (
                          <div 
                            key={msg.id} 
                            className={`flex flex-col max-w-[80%] ${
                              isMe ? "ml-auto items-end" : "mr-auto items-start"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 mb-1">
                              <span className="text-[10px] font-extrabold text-slate-600 dark:text-neutral-300">
                                {msg.senderPrivacy === "anonymous" ? "Anonymous Neighbor" : msg.senderName}
                              </span>
                              <span className="text-[9px] bg-slate-100 dark:bg-white/5 px-1.5 py-0.2 rounded text-slate-500 dark:text-neutral-500 uppercase font-bold tracking-wider font-mono">
                                {msg.senderBadge}
                              </span>
                              <span className="text-[8px] text-slate-400 dark:text-neutral-500">
                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>

                            {/* Message Bubble */}
                            <div className={`p-3 rounded-2xl text-xs relative overflow-hidden border ${
                              isMe 
                                ? "bg-gradient-to-tr from-emerald-500 to-teal-600 text-white border-emerald-400/20 shadow-md rounded-tr-none" 
                                : "bg-slate-100 dark:bg-[#110926]/40 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-white/5 rounded-tl-none shadow-sm"
                            }`}>
                              {/* Content text */}
                              <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>

                              {/* Render media attachments if present */}
                              {msg.mediaUrl && (
                                <div className="mt-2 p-1.5 rounded-xl bg-black/10 dark:bg-black/30 border border-white/5">
                                  {msg.mediaType === "image" && (
                                    <div className="space-y-1">
                                      <img src={msg.mediaUrl} alt="Attached pic" className="rounded-lg max-h-32 object-cover w-full" referrerPolicy="no-referrer" />
                                      <span className="text-[9px] text-slate-500 dark:text-neutral-400 flex items-center gap-1">
                                        <Image className="w-3 h-3 text-emerald-400" /> {msg.mediaName}
                                      </span>
                                    </div>
                                  )}
                                  {msg.mediaType === "video" && (
                                    <div className="flex items-center gap-1.5 text-[10px] py-1">
                                      <Video className="w-4 h-4 text-rose-400" />
                                      <span className="underline font-bold truncate max-w-[120px]">{msg.mediaName}</span>
                                    </div>
                                  )}
                                  {msg.mediaType === "voice" && (
                                    <div className="flex items-center gap-1.5 text-[10px] py-1">
                                      <Mic className="w-4 h-4 text-blue-400" />
                                      <span className="font-bold flex items-center gap-1">
                                        <Volume2 className="w-3.5 h-3.5" /> Voice note (0:32s)
                                      </span>
                                    </div>
                                  )}
                                  {msg.mediaType === "document" && (
                                    <div className="flex items-center gap-1.5 text-[10px] py-1">
                                      <FileText className="w-4 h-4 text-amber-400" />
                                      <span className="underline truncate max-w-[120px]">{msg.mediaName}</span>
                                    </div>
                                  )}
                                  {msg.mediaType === "location" && (
                                    <div className="flex items-center gap-1.5 text-[10px] py-1">
                                      <MapPin className="w-4 h-4 text-emerald-400" />
                                      <span className="font-semibold">{msg.mediaName}</span>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* AI moderation notice */}
                              {msg.isAiModerated && (
                                <span className="absolute bottom-1 right-2 text-[7px] font-bold tracking-widest text-white/50 uppercase flex items-center gap-0.5">
                                  <Sparkles className="w-2.5 h-2.5" /> AI Moderated
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                    {/* Moderation warnings info */}
                    {moderationNote && (
                      <div className="bg-slate-100 dark:bg-[#110926]/40 p-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-[10px] text-amber-600 dark:text-amber-400 text-center font-bold relative z-10 animate-fade-in flex items-center justify-center gap-1">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        <span>{moderationNote}</span>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  {/* Input form */}
                  <form onSubmit={handleSendMessage} className="p-3 bg-slate-50 dark:bg-slate-950/20 border-t border-slate-200 dark:border-white/5 flex flex-col gap-2 shrink-0">
                    {/* Selected attachment bar */}
                    {attachment && (
                      <div className="flex justify-between items-center bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl text-xs">
                        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span className="font-bold">ATTACHED:</span>
                          <span className="underline truncate max-w-[150px]">{attachment.name}</span>
                        </div>
                        <button type="button" onClick={() => setAttachment(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Controls row */}
                    <div className="flex gap-1.5 items-center bg-white dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-white/5 relative">
                      <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Say something to your neighbors..."
                        className="flex-1 bg-transparent border-none outline-none text-slate-800 dark:text-white text-xs px-2.5 focus:ring-0"
                      />

                      {/* Attachment trigger dropdown */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSimulateAttachment("image")}
                          title="Simulate image upload"
                          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition rounded-lg"
                        >
                          <Image className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSimulateAttachment("voice")}
                          title="Simulate audio record"
                          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition rounded-lg"
                        >
                          <Mic className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSimulateAttachment("document")}
                          title="Simulate document select"
                          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition rounded-lg"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSimulateAttachment("location")}
                          title="Simulate approximate location tag"
                          className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition rounded-lg"
                        >
                          <MapPin className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="submit"
                        disabled={isAiModerating}
                        className="p-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl shadow-md transition disabled:opacity-50 cursor-pointer"
                      >
                        {isAiModerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Nearby Member list in sidebar - taking 1 col */}
                <div className="hidden md:flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 rounded-3xl p-4 shadow-md overflow-hidden h-full">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-neutral-400 mb-3 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" />
                    Online in {userWard}
                  </h4>
                  <div className="flex-1 overflow-y-auto space-y-3">
                    {members.filter(m => m.status === "online").map((m) => (
                      <div key={m.id} className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-white/[0.02] transition">
                        <div className="relative">
                          <div className="w-7 h-7 rounded bg-gradient-to-tr from-purple-500 to-indigo-500 text-white flex items-center justify-center text-[10px] font-bold uppercase shadow-sm">
                            {m.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 border border-white dark:border-slate-900" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[11px] font-extrabold text-slate-700 dark:text-white truncate">{m.name}</span>
                          <span className="block text-[9px] text-purple-600 dark:text-purple-300 font-mono scale-90 origin-left uppercase">{m.badge}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================
               3. POLLS SCREEN
               ========================================== */}
            {activeTab === "polls" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">Neighborhood Opinion Polls</h2>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">Vote on community actions or pitch new improvement programs</p>
                  </div>
                  <button
                    onClick={() => setIsCreatingPoll(!isCreatingPoll)}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Poll</span>
                  </button>
                </div>

                {/* Create poll box */}
                {isCreatingPoll && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    onSubmit={handleCreatePoll}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-5 rounded-3xl shadow-lg space-y-4 max-w-xl relative"
                  >
                    <button type="button" onClick={() => setIsCreatingPoll(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white flex items-center gap-1.5">
                      <Vote className="w-4 h-4 text-emerald-500" />
                      Publish New Community Poll
                    </h3>

                    <div className="space-y-2">
                      <label className="text-[11px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Poll Question</label>
                      <input
                        type="text"
                        required
                        value={newPollQuestion}
                        onChange={(e) => setNewPollQuestion(e.target.value)}
                        placeholder="e.g. Should we lobby for a kids bicycle lane in Carter Road?"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500 text-slate-800 dark:text-white"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Options</label>
                      {newPollOptions.map((opt, i) => (
                        <div key={i} className="flex gap-2">
                          <input
                            type="text"
                            required
                            value={opt}
                            onChange={(e) => {
                              const next = [...newPollOptions];
                              next[i] = e.target.value;
                              setNewPollOptions(next);
                            }}
                            placeholder={`Option ${i + 1}`}
                            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-1.5 text-xs outline-none text-slate-800 dark:text-white"
                          />
                          {newPollOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() => setNewPollOptions(prev => prev.filter((_, idx) => idx !== i))}
                              className="text-rose-500 text-xs px-2 hover:bg-rose-500/10 rounded"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => setNewPollOptions(prev => [...prev, ""])}
                        className="text-[11px] text-emerald-500 dark:text-purple-400 font-bold hover:underline block pt-1"
                      >
                        + Add option
                      </button>
                    </div>

                    <div className="flex gap-2 pt-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsCreatingPoll(false)}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md"
                      >
                        Launch Poll
                      </button>
                    </div>
                  </motion.form>
                )}

                {/* Poll List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {polls.map((poll) => {
                    const totalVotes = poll.options.reduce((sum, o) => sum + o.votes, 0);
                    const hasVoted = currentUser && poll.votedUsers && poll.votedUsers[currentUser.id] !== undefined && poll.votedUsers[currentUser.id] !== -1;
                    const selectedIndex = currentUser && poll.votedUsers ? poll.votedUsers[currentUser.id] : -1;

                    return (
                      <div key={poll.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-5 rounded-3xl shadow-sm space-y-4">
                        <div>
                          <span className="text-[10px] text-slate-400 dark:text-neutral-500 block font-mono">
                            Created by: <strong className="text-slate-600 dark:text-slate-300">{poll.creatorName}</strong>
                          </span>
                          <h3 className="text-sm font-extrabold text-slate-800 dark:text-white leading-snug mt-1">{poll.question}</h3>
                        </div>

                        {/* Options */}
                        <div className="space-y-2.5">
                          {poll.options.map((opt, idx) => {
                            const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                            const isSelected = selectedIndex === idx;

                            return (
                              <div
                                key={idx}
                                onClick={() => handleVote(poll.id, idx)}
                                className={`group relative p-3 rounded-2xl border text-xs cursor-pointer overflow-hidden transition-all duration-300 ${
                                  isSelected
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300"
                                    : "bg-slate-50 dark:bg-[#120b24]/20 border-slate-100 dark:border-white/[0.03] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/10"
                                }`}
                              >
                                {/* Animated result background bar */}
                                <div 
                                  className={`absolute top-0 left-0 bottom-0 transition-all duration-500 ease-out z-0 ${
                                    isSelected ? "bg-emerald-500/15" : "bg-slate-200/30 dark:bg-white/[0.02]"
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />

                                <div className="relative z-10 flex justify-between items-center">
                                  <span className="font-extrabold flex items-center gap-1.5">
                                    {isSelected && <Check className="w-3.5 h-3.5 text-emerald-500" />}
                                    {opt.text}
                                  </span>
                                  <span className="font-mono font-black scale-95">{pct}% ({opt.votes})</span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-neutral-500 font-mono">
                          <span>Total Voted: {totalVotes} citizens</span>
                          <span>{hasVoted ? "✓ Vote logged" : "Click option to vote"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ==========================================
               4. LOCAL EVENTS AREA
               ========================================== */}
            {activeTab === "events" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-800 dark:text-white uppercase tracking-wider">Community Events</h2>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">RSVP to ongoing cleanliness drives, meetings, or create your own</p>
                  </div>
                  <button
                    onClick={() => setIsCreatingEvent(!isCreatingEvent)}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Event</span>
                  </button>
                </div>

                {/* Create Event Form */}
                {isCreatingEvent && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    onSubmit={handleCreateEvent}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-5 rounded-3xl shadow-lg space-y-4 max-w-xl relative"
                  >
                    <button type="button" onClick={() => setIsCreatingEvent(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-amber-500" />
                      Plan Community Volunteer Event
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Event Category</label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value as any)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                        >
                          <option value="Cleanliness">Cleanliness Drive</option>
                          <option value="Tree Plantation">Tree Plantation</option>
                          <option value="Blood Donation">Blood Donation Camp</option>
                          <option value="Awareness">Awareness Campaign</option>
                          <option value="Local Meeting">Local Assembly Meeting</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Title</label>
                        <div className="flex gap-1.5">
                          <input
                            type="text"
                            required
                            value={eventTitle}
                            onChange={(e) => setEventTitle(e.target.value)}
                            placeholder="Sapling Planting Drive"
                            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                          />
                          <button
                            type="button"
                            onClick={handleSuggestEventTitles}
                            disabled={isAiSuggestingTitle || !eventDesc}
                            title="Let Gemini suggest 3 titles based on description"
                            className="px-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-xl text-xs font-bold border border-emerald-500/20 disabled:opacity-50"
                          >
                            {isAiSuggestingTitle ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Detailed Description</label>
                      <textarea
                        required
                        value={eventDesc}
                        onChange={(e) => setEventDesc(e.target.value)}
                        placeholder="Write down the core agenda, sapling distribution strategy, what to bring, etc."
                        rows={3}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Date</label>
                        <input
                          type="date"
                          required
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Time</label>
                        <input
                          type="text"
                          required
                          value={eventTime}
                          onChange={(e) => setEventTime(e.target.value)}
                          placeholder="e.g. 08:30 AM"
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Location Coordinates / Venue</label>
                      <input
                        type="text"
                        required
                        value={eventLocation}
                        onChange={(e) => setEventLocation(e.target.value)}
                        placeholder="e.g. Pali Hill Main Municipal Park entrance"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                      />
                    </div>

                    <div className="flex gap-2 pt-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsCreatingEvent(false)}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shadow-md"
                      >
                        Launch Event
                      </button>
                    </div>
                  </motion.form>
                )}

                {/* Event Cards List */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {events.map((evt) => {
                    const isRSVPd = currentUser && evt.participants.includes(currentUser.name);

                    return (
                      <div key={evt.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-5 rounded-3xl shadow-sm flex flex-col justify-between gap-4">
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 rounded-lg text-[10px] font-bold font-mono uppercase">
                              {evt.type}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                              By: <strong className="text-slate-600 dark:text-slate-300">{evt.creatorName}</strong>
                            </span>
                          </div>

                          <div>
                            <h3 className="text-sm font-extrabold text-slate-800 dark:text-white leading-snug">{evt.title}</h3>
                            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 leading-relaxed">{evt.description}</p>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-100 dark:border-white/5 py-3">
                            <div className="space-y-0.5">
                              <span className="text-[9px] text-slate-400 dark:text-neutral-500 uppercase font-mono block">DATE & TIME</span>
                              <span className="font-extrabold text-slate-700 dark:text-slate-200 block">{evt.date} • {evt.time}</span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[9px] text-slate-400 dark:text-neutral-500 uppercase font-mono block">MEETING POINT</span>
                              <span className="font-extrabold text-slate-700 dark:text-slate-200 block truncate">{evt.location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center mt-2">
                          <div className="flex items-center gap-1 text-[10px] text-slate-500 dark:text-neutral-500 font-mono">
                            <Users className="w-3.5 h-3.5 text-purple-400" />
                            <span>RSVP: <strong className="text-slate-700 dark:text-white">{evt.participants.length} neighbors</strong></span>
                          </div>

                          <button
                            onClick={() => handleRSVP(evt.id)}
                            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                              isRSVPd
                                ? "bg-emerald-500 text-white shadow-sm"
                                : "bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/5"
                            }`}
                          >
                            {isRSVPd ? <Check className="w-3.5 h-3.5" /> : null}
                            <span>{isRSVPd ? "Going" : "RSVP"}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ==========================================
               5. EMERGENCY ALERTS SCREEN
               ========================================== */}
            {activeTab === "alerts" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-base font-extrabold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-2">
                      <AlertOctagon className="w-5 h-5 text-rose-500 animate-pulse" />
                      Emergency Neighborhood Broadcasts
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-neutral-400">Instantly warn your community blocks regarding severe municipal hazards</p>
                  </div>
                  <button
                    onClick={() => setIsCreatingAlert(!isCreatingAlert)}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Broadcast Alert</span>
                  </button>
                </div>

                {/* Create Alert Form */}
                {isCreatingAlert && (
                  <motion.form
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    onSubmit={handleCreateAlert}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/5 p-5 rounded-3xl shadow-lg space-y-4 max-w-xl relative"
                  >
                    <button type="button" onClick={() => setIsCreatingAlert(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-white flex items-center gap-1.5">
                      <Megaphone className="w-4 h-4 text-rose-500 animate-bounce" />
                      Issue Neighborhood Safety Warning
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Hazard Type</label>
                        <select
                          value={alertType}
                          onChange={(e) => setAlertType(e.target.value as any)}
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                        >
                          <option value="Flooding">Flooding</option>
                          <option value="Fire">Active Fire</option>
                          <option value="Power Outage">Power Outage</option>
                          <option value="Water Leakage">Water Pipeline Burst</option>
                          <option value="Road Block">Road Block / Crash</option>
                          <option value="Crime Alert">Suspicious Activity / Crime</option>
                        </select>
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Affected Sector / Location</label>
                        <input
                          type="text"
                          required
                          value={alertLocation}
                          onChange={(e) => setAlertLocation(e.target.value)}
                          placeholder="e.g. Hill Road intersection near St. Andrews"
                          className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Hazard Details</label>
                      <textarea
                        required
                        value={alertDesc}
                        onChange={(e) => setAlertDesc(e.target.value)}
                        placeholder="Be clear and direct. E.g. Severe waterlogging over 2 feet deep, vehicles stalling. Rescue team required."
                        rows={3}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:text-white"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase block">Severity Level</label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                          <input
                            type="radio"
                            name="severity"
                            checked={alertSeverity === "High"}
                            onChange={() => setAlertSeverity("High")}
                            className="text-rose-500 focus:ring-rose-500"
                          />
                          <span>High Concern</span>
                        </label>
                        <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                          <input
                            type="radio"
                            name="severity"
                            checked={alertSeverity === "Critical"}
                            onChange={() => setAlertSeverity("Critical")}
                            className="text-rose-500 focus:ring-rose-500"
                          />
                          <span className="text-rose-600 font-extrabold animate-pulse">CRITICAL DANGER</span>
                        </label>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsCreatingAlert(false)}
                        className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold shadow-md"
                      >
                        Broadcast Warning
                      </button>
                    </div>
                  </motion.form>
                )}

                {/* Alerts List */}
                <div className="space-y-4">
                  {alerts.length === 0 ? (
                    <div className="text-center p-8 bg-white dark:bg-slate-900 border border-slate-100 dark:border-white/5 rounded-3xl">
                      <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                      <p className="text-xs text-slate-500 dark:text-neutral-400 font-bold mt-2">
                        All clear! No active hazards are reported in the neighborhood.
                      </p>
                    </div>
                  ) : (
                    alerts.map((alt) => (
                      <div
                        key={alt.id}
                        className={`p-5 rounded-3xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative overflow-hidden shadow-sm transition ${
                          alt.isResolved
                            ? "bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-white/5 text-slate-500"
                            : alt.severity === "Critical"
                            ? "bg-rose-500/10 border-rose-500/30 text-rose-950 dark:text-rose-200 animate-pulse"
                            : "bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200"
                        }`}
                      >
                        {/* Blinking sidebar indicators */}
                        {!alt.isResolved && (
                          <div className={`absolute top-0 left-0 bottom-0 w-1.5 ${
                            alt.severity === "Critical" ? "bg-rose-600" : "bg-amber-500"
                          }`} />
                        )}

                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black font-mono uppercase border ${
                              alt.isResolved 
                                ? "bg-slate-100 border-slate-200 text-slate-400 dark:bg-white/5" 
                                : alt.severity === "Critical"
                                ? "bg-rose-500/20 border-rose-500/30 text-rose-600 dark:text-rose-400"
                                : "bg-amber-500/20 border-amber-500/30 text-amber-600 dark:text-amber-400"
                            }`}>
                              {alt.type}
                            </span>
                            {alt.isResolved && (
                              <span className="text-[10px] text-emerald-500 font-extrabold flex items-center gap-0.5 font-mono">
                                <CheckCircle2 className="w-3.5 h-3.5" /> RESOLVED
                              </span>
                            )}
                            <span className="text-[9px] text-slate-400 dark:text-neutral-500 font-mono">
                              By: {alt.creatorName} • {new Date(alt.createdAt).toLocaleTimeString()}
                            </span>
                          </div>

                          <p className={`text-xs leading-relaxed font-semibold ${alt.isResolved ? "text-slate-400 line-through" : ""}`}>{alt.description}</p>
                          <span className="text-xs text-slate-500 dark:text-neutral-400 block font-semibold">📍 {alt.location}</span>
                        </div>

                        {/* Action - Resolve warning */}
                        {!alt.isResolved && (currentUser?.isMunicipalOfficer || alt.creatorId === currentUser?.id) && (
                          <button
                            onClick={() => handleResolveAlert(alt.id)}
                            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold shrink-0 shadow-sm cursor-pointer"
                          >
                            Mark Resolved
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
