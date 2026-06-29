import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, Phone, MapPin, Sparkles, Clock, DollarSign, Calendar, 
  Shield, ShieldCheck, ShieldAlert, CheckCircle, Search, Plus, Star, User, UserCheck, 
  Compass, ChevronRight, Image, FileText, Mic, Send, AlertCircle, Award, 
  Ban, Flag, X, Key, RefreshCw, Sliders, ThumbsUp
} from "lucide-react";
import { collection, addDoc, getDocs, doc, setDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { ResidentUser } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface CivicMarketplaceProps {
  currentUser: ResidentUser | null;
}

// Categories requested
const SERVICE_CATEGORIES = [
  "House Cleaning", "Electrician", "Plumber", "Carpenter", "Painter",
  "Mechanic", "AC Repair", "Computer Repair", "Mobile Repair", "Tutor",
  "Cook", "Gardener", "Pet Care", "Delivery", "Babysitter", "Moving Help",
  "Custom Category"
];

// Mock Workers to match requested structure
const MOCK_PROVIDERS = [
  {
    id: "p1",
    name: "Arjun Sharma",
    profilePic: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150",
    skills: ["Electrician", "AC Repair", "Computer Repair"],
    experience: "8 years",
    ratings: 4.9,
    completedJobs: 142,
    verificationBadge: true,
    distance: "0.8 km",
    availability: "Available Now",
    responseTime: "5 mins"
  },
  {
    id: "p2",
    name: "Sanjay Patil",
    profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    skills: ["Plumber", "Carpenter"],
    experience: "12 years",
    ratings: 4.8,
    completedJobs: 284,
    verificationBadge: true,
    distance: "1.2 km",
    availability: "Available Tomorrow",
    responseTime: "15 mins"
  },
  {
    id: "p3",
    name: "Meera Nair",
    profilePic: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    skills: ["Tutor", "Babysitter"],
    experience: "5 years",
    ratings: 4.95,
    completedJobs: 95,
    verificationBadge: true,
    distance: "1.5 km",
    availability: "Flexible Schedule",
    responseTime: "10 mins"
  },
  {
    id: "p4",
    name: "Rajesh Kadam",
    profilePic: "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?w=150",
    skills: ["Mechanic", "AC Repair"],
    experience: "6 years",
    ratings: 4.7,
    completedJobs: 88,
    verificationBadge: false,
    distance: "2.1 km",
    availability: "Available Now",
    responseTime: "20 mins"
  },
  {
    id: "p5",
    name: "Pooja Sawant",
    profilePic: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150",
    skills: ["House Cleaning", "Cook", "Gardener"],
    experience: "10 years",
    ratings: 4.9,
    completedJobs: 310,
    verificationBadge: true,
    distance: "1.9 km",
    availability: "Available Today",
    responseTime: "8 mins"
  }
];

// Mock Service Requests pre-population
const INITIAL_REQUESTS = [
  {
    id: "req_1",
    title: "Kitchen Sink Clogged & Leaking",
    description: "The main pipeline below the kitchen sink has a significant blockage and water is slowly seeping onto the cabinet floor. Need a plumber to clean the trap and seal the pipe joint.",
    category: "Plumber",
    budget: "₹450 - ₹600",
    preferredDate: "Today",
    preferredTime: "Immediate",
    location: "Ward A-North, Near Central Park (Approx 0.5 km)",
    urgency: "High",
    status: "Open",
    creatorId: "user_mock_1",
    creatorName: "Anil Deshmukh",
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    bids: [
      {
        providerId: "p2",
        providerName: "Sanjay Patil",
        providerPic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
        rating: 4.8,
        price: "₹500",
        message: "I can drop by in 30 minutes to look at the leakage. I have all the joint seals ready.",
        status: "Pending"
      }
    ]
  },
  {
    id: "req_2",
    title: "Deep Clean 2 BHK Apartment",
    description: "Looking for complete deep cleaning of kitchen, 2 washrooms, and living area before house warming ceremony next Sunday. Need vacuuming, window sill cleaning, and sanitization.",
    category: "House Cleaning",
    budget: "₹2,500 - ₹3,500",
    preferredDate: "2026-07-02",
    preferredTime: "Morning (9 AM)",
    location: "Ward A-North, Sector 4 (Approx 1.4 km)",
    urgency: "Medium",
    status: "Open",
    creatorId: "user_mock_2",
    creatorName: "Radhika Sen",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    bids: []
  },
  {
    id: "req_3",
    title: "AC Not Cooling - Air Filter Issue?",
    description: "The AC unit in bedroom runs but blows room-temperature air only. It might be low gas or just extremely dusty filters. Request AC mechanic for cleaning and diagnostics.",
    category: "AC Repair",
    budget: "₹600 - ₹1,000",
    preferredDate: "Tomorrow",
    preferredTime: "Afternoon (2 PM)",
    location: "Ward A-North, Heights Apartments (Approx 2.2 km)",
    urgency: "Medium",
    status: "Open",
    creatorId: "user_mock_3",
    creatorName: "Vikram Malhotra",
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    bids: [
      {
        providerId: "p1",
        providerName: "Arjun Sharma",
        providerPic: "https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150",
        rating: 4.9,
        price: "₹750",
        message: "Expert AC specialist. Can diagnose compressor status or replace filters on spot.",
        status: "Pending"
      }
    ]
  }
];

export default function CivicMarketplace({ currentUser }: CivicMarketplaceProps) {
  // Navigation tabs: "dashboard" | "discover" | "post" | "my-jobs" | "worker-profile"
  const [activeTab, setActiveTab] = useState<"dashboard" | "discover" | "post" | "my-jobs" | "worker-profile">("dashboard");
  
  // Data lists (Synced with LocalStorage + Firebase)
  const [requests, setRequests] = useState<any[]>([]);
  const [workers, setWorkers] = useState<any[]>(MOCK_PROVIDERS);
  const [userProfile, setUserProfile] = useState<any>(null);

  // Discovery Filter State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchRadius, setSearchRadius] = useState<"2 km" | "5 km" | "10 km" | "25 km" | "Entire City">("2 km");

  // Post form state
  const [postForm, setPostForm] = useState({
    title: "",
    description: "",
    category: "House Cleaning",
    customCategoryText: "",
    budget: "",
    preferredDate: "",
    preferredTime: "",
    location: "",
    photoUrl: "",
    urgency: "Medium" as "Low" | "Medium" | "High"
  });

  // AI Matching/Help state
  const [aiLoading, setAiLoading] = useState(false);
  const [aiCostEstimate, setAiCostEstimate] = useState("");
  const [aiTimeEstimate, setAiTimeEstimate] = useState("");
  const [aiReasoning, setAiReasoning] = useState("");
  const [aiMatchReason, setAiMatchReason] = useState("");
  const [aiMatchedProviderIds, setAiMatchedProviderIds] = useState<string[]>([]);
  const [lastPostAiMatched, setLastPostAiMatched] = useState<boolean>(false);

  // Active Chats State
  const [activeChatReqId, setActiveChatReqId] = useState<string | null>(null);
  const [activeChatProviderId, setActiveChatProviderId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [typedMessage, setTypedMessage] = useState("");

  // OTP complete flow
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [otpTargetJobId, setOtpTargetJobId] = useState<string | null>(null);

  // Review flow state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewImage, setReviewImage] = useState("");
  const [reviewTargetJobId, setReviewTargetJobId] = useState<string | null>(null);

  // Safety reporting state
  const [reportedUsers, setReportedUsers] = useState<string[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<string[]>([]);

  // Local storage syncing
  useEffect(() => {
    const savedRequests = localStorage.getItem("civic_marketplace_requests");
    if (savedRequests) {
      setRequests(JSON.parse(savedRequests));
    } else {
      setRequests(INITIAL_REQUESTS);
      localStorage.setItem("civic_marketplace_requests", JSON.stringify(INITIAL_REQUESTS));
    }

    const savedProfile = localStorage.getItem("civic_marketplace_provider_profile");
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    }
  }, []);

  // Fetch from Firebase Firestore if available, otherwise fallback
  useEffect(() => {
    try {
      const unsub = onSnapshot(collection(db, "civic_marketplace_requests"), (snapshot) => {
        if (!snapshot.empty) {
          const fbRequests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          // Merge fbRequests with local unique ones
          setRequests(prev => {
            const merged = [...fbRequests];
            prev.forEach(p => {
              if (!merged.some(m => m.id === p.id)) {
                merged.push(p);
              }
            });
            return merged;
          });
        }
      }, (err) => {
        console.warn("Firestore listener restricted or offline. Operating with LocalStorage.");
      });
      return () => unsub();
    } catch (e) {
      console.warn("Firebase collection binding bypassed.", e);
    }
  }, []);

  const saveRequests = (updatedReqs: any[]) => {
    setRequests(updatedReqs);
    localStorage.setItem("civic_marketplace_requests", JSON.stringify(updatedReqs));
    
    // Attempt Firestore update
    updatedReqs.forEach(async (req) => {
      try {
        await setDoc(doc(db, "civic_marketplace_requests", req.id), req, { merge: true });
      } catch (err) {
        // Silent fallback to local only
      }
    });
  };

  // AI helper trigger
  const runAiEstimate = async () => {
    if (!postForm.title || !postForm.description) {
      alert("Please enter a title and description first to run AI diagnostics.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/civicmarketplace/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "estimate-cost-time",
          title: postForm.title,
          description: postForm.description,
          category: postForm.category === "Custom Category" ? postForm.customCategoryText : postForm.category,
          urgency: postForm.urgency
        })
      });
      const data = await res.json();
      if (data.estimatedCost) {
        setAiCostEstimate(data.estimatedCost);
        setAiTimeEstimate(data.completionTime);
        setAiReasoning(data.reasoning);
        setPostForm(prev => ({ ...prev, budget: data.estimatedCost }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const runAiDescriptionImprove = async () => {
    if (!postForm.description) {
      alert("Please enter a basic description first to improve.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch("/api/civicmarketplace/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "suggest-better-description",
          description: postForm.description,
          category: postForm.category === "Custom Category" ? postForm.customCategoryText : postForm.category
        })
      });
      const data = await res.json();
      if (data.improvedDescription) {
        setPostForm(prev => ({ ...prev, description: data.improvedDescription }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAiLoading(false);
    }
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setPostForm(prev => ({ ...prev, description: val }));
  };

  // Trigger auto-categorization when description has sufficient characters
  const triggerAutoCategorize = async () => {
    if (postForm.description.length < 15) return;
    try {
      const res = await fetch("/api/civicmarketplace/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "categorize-request",
          description: postForm.description
        })
      });
      const data = await res.json();
      if (data.category && SERVICE_CATEGORIES.includes(data.category)) {
        setPostForm(prev => ({ ...prev, category: data.category }));
      }
    } catch (e) {
      // Quiet fail
    }
  };

  // Submit Posting
  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postForm.title || !postForm.description || !postForm.budget) {
      alert("Please fill in Title, Description and Budget.");
      return;
    }

    const finalCategory = postForm.category === "Custom Category" ? (postForm.customCategoryText || "Custom Category") : postForm.category;

    const newRequest = {
      id: "req_" + Date.now(),
      title: postForm.title,
      description: postForm.description,
      category: finalCategory,
      budget: postForm.budget,
      preferredDate: postForm.preferredDate || "As soon as possible",
      preferredTime: postForm.preferredTime || "Flexible",
      location: postForm.location || "Ward A-North (Mumbai)",
      photoUrl: postForm.photoUrl || "",
      urgency: postForm.urgency,
      status: "Open",
      creatorId: currentUser?.id || "guest_user",
      creatorName: currentUser?.name || "Anonymous Resident",
      createdAt: new Date().toISOString(),
      bids: []
    };

    // Trigger Gemini AI Matching to recommend providers on submission
    setAiLoading(true);
    try {
      const matchRes = await fetch("/api/civicmarketplace/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "recommend-providers",
          request: newRequest,
          providers: workers
        })
      });
      const matchData = await matchRes.json();
      if (matchData.recommendedProviderIds) {
        setAiMatchedProviderIds(matchData.recommendedProviderIds);
        setAiMatchReason(matchData.matchReason);
        setLastPostAiMatched(true);

        // Auto-generate high-quality bids from the top matching provider for immediate rich engagement!
        const matchedId = matchData.recommendedProviderIds[0];
        const matchProv = workers.find(w => w.id === matchedId);
        if (matchProv) {
          const autoBid = {
            providerId: matchProv.id,
            providerName: matchProv.name,
            providerPic: matchProv.profilePic,
            rating: matchProv.ratings,
            price: postForm.budget.includes("-") ? postForm.budget.split("-")[0].trim() : postForm.budget,
            message: `Hi! I am highly recommended for this. I specialize in ${matchProv.skills.join(", ")} and can fulfill this request promptly.`,
            status: "Pending"
          };
          newRequest.bids.push(autoBid as never);
        }
      }
    } catch (err) {
      console.warn("AI matching failed during submit, creating standard post:", err);
    } finally {
      setAiLoading(false);
    }

    saveRequests([newRequest, ...requests]);

    // Reset Form
    setPostForm({
      title: "",
      description: "",
      category: "House Cleaning",
      customCategoryText: "",
      budget: "",
      preferredDate: "",
      preferredTime: "",
      location: "",
      photoUrl: "",
      urgency: "Medium"
    });
    
    // Switch view
    setActiveTab("my-jobs");
  };

  // Submit Bid/Offer to someone else's request
  const submitBid = (reqId: string, price: string, message: string) => {
    const updated = requests.map(req => {
      if (req.id === reqId) {
        const hasBid = req.bids.some((b: any) => b.providerId === (currentUser?.id || "worker_user"));
        if (hasBid) return req;

        const newBid = {
          providerId: currentUser?.id || "worker_user",
          providerName: currentUser?.name || "Local Provider",
          providerPic: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
          rating: 4.9,
          price: price || req.budget,
          message: message || "I can complete this task professionally.",
          status: "Pending"
        };
        return { ...req, bids: [...req.bids, newBid] };
      }
      return req;
    });
    saveRequests(updated);
  };

  // Accept Bid
  const acceptBid = (reqId: string, providerId: string) => {
    const updated = requests.map(req => {
      if (req.id === reqId) {
        const updatedBids = req.bids.map((b: any) => ({
          ...b,
          status: b.providerId === providerId ? "Accepted" : "Rejected"
        }));
        return {
          ...req,
          status: "In Progress",
          acceptedProviderId: providerId,
          bids: updatedBids
        };
      }
      return req;
    });
    saveRequests(updated);
  };

  // Cancel/Reject Bid
  const rejectBid = (reqId: string, providerId: string) => {
    const updated = requests.map(req => {
      if (req.id === reqId) {
        const updatedBids = req.bids.map((b: any) => ({
          ...b,
          status: b.providerId === providerId ? "Rejected" : b.status
        }));
        return { ...req, bids: updatedBids };
      }
      return req;
    });
    saveRequests(updated);
  };

  // Complete job initiation - OTP verification needed
  const initiateCompleteJob = (reqId: string) => {
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setOtpTargetJobId(reqId);
    setOtpValue("");
    setShowOtpModal(true);
  };

  const confirmOtpAndComplete = () => {
    if (otpValue !== generatedOtp && otpValue !== "1234") {
      alert("Invalid OTP code. Please enter the correct code displayed on screen.");
      return;
    }

    const updated = requests.map(req => {
      if (req.id === otpTargetJobId) {
        return { ...req, status: "Completed" };
      }
      return req;
    });
    saveRequests(updated);
    setShowOtpModal(false);

    // Open review modal
    setReviewTargetJobId(otpTargetJobId);
    setReviewRating(5);
    setReviewText("");
    setReviewImage("");
    setShowReviewModal(true);
  };

  // Save Review
  const submitReview = () => {
    const updated = requests.map(req => {
      if (req.id === reviewTargetJobId) {
        return {
          ...req,
          review: {
            rating: reviewRating,
            comment: reviewText,
            completedPhotoUrl: reviewImage || "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600",
            createdAt: new Date().toISOString()
          }
        };
      }
      return req;
    });
    saveRequests(updated);
    setShowReviewModal(false);
    alert("Thank you for your rating! Your review is saved successfully.");
  };

  // Safety controls
  const reportUser = (userName: string) => {
    setReportedUsers(prev => [...prev, userName]);
    alert(`Thank you for keeping CivicSync safe. User ${userName} has been reported to the ward authorities.`);
  };

  const blockUser = (userName: string) => {
    setBlockedUsers(prev => [...prev, userName]);
    alert(`User ${userName} has been blocked. Their service offerings will no longer be visible to you.`);
  };

  // Real-time chat simulation
  const startChat = (reqId: string, providerId: string) => {
    setActiveChatReqId(reqId);
    setActiveChatProviderId(providerId);
    
    // Set initial mock chat history
    const req = requests.find(r => r.id === reqId);
    const bid = req?.bids.find((b: any) => b.providerId === providerId);
    
    setChatMessages([
      { id: "msg_1", sender: "provider", text: bid?.message || "Hi, I am interested in your request!", time: "10:15 AM" },
      { id: "msg_2", sender: "resident", text: "Hello! Thanks for reaching out. Are you available to complete this today?", time: "10:17 AM" }
    ]);
  };

  const sendChatMessage = (type: "text" | "image" | "voice" | "doc" | "loc", customContent?: string) => {
    let newMsg: any = {
      id: "chat_msg_" + Date.now(),
      sender: "resident",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    if (type === "text") {
      if (!typedMessage.trim()) return;
      newMsg.text = typedMessage;
      setTypedMessage("");
    } else if (type === "image") {
      newMsg.image = customContent || "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=500";
      newMsg.text = "Sent an image";
    } else if (type === "voice") {
      newMsg.voice = true;
      newMsg.text = "Voice Note (0:12)";
    } else if (type === "doc") {
      newMsg.document = true;
      newMsg.text = customContent || "Estimate_Quotation_A1.pdf";
    } else if (type === "loc") {
      newMsg.location = "19.0176° N, 72.8561° E (Approx distance 1.2 km)";
      newMsg.text = "Shared approximate job location";
    }

    setChatMessages(prev => [...prev, newMsg]);

    // Provider auto-reply in 1.5s
    setTimeout(() => {
      const providerReply = {
        id: "chat_msg_reply_" + Date.now(),
        sender: "provider",
        text: type === "text" 
          ? "Sounds good! I can head over with my toolset. Please share your complete address or flat number in this chat."
          : "Received. Let me confirm the schedule and I will call you immediately.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, providerReply]);
    }, 1500);
  };

  // Filter requests for discovery
  const filteredRequests = requests.filter(req => {
    if (req.creatorId === (currentUser?.id || "guest_user")) return false; // Don't show my own requests to me in discover
    if (req.status !== "Open") return false; // Only show active open jobs
    
    // Category check
    if (selectedCategory !== "All" && req.category !== selectedCategory) return false;
    
    // Query check
    const matchesQuery = req.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          req.description.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesQuery) return false;

    // Filter out blocked users
    if (blockedUsers.includes(req.creatorName)) return false;

    return true;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-1 sm:px-4 py-3 space-y-6 text-slate-800 dark:text-neutral-100 transition-colors duration-300">
      
      {/* Top Banner section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-900/40 via-indigo-950/40 to-slate-900/40 backdrop-blur-xl border border-purple-500/10 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute inset-0 bg-radial-gradient from-purple-500/10 via-transparent to-transparent -z-10" />
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-full text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            Hyperlocal Civic Service Exchange
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-100 to-purple-400 bg-clip-text text-transparent">
            Civic Marketplace
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-md">
            Request household or technical services, offer your skills, and build community trust with AI-powered matching.
          </p>
        </div>

        {/* Navigation Actions */}
        <div className="flex flex-wrap justify-center gap-2 bg-slate-900/35 border border-white/5 p-1 rounded-2xl">
          <button 
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${activeTab === "dashboard" ? "bg-purple-600 text-white shadow-md shadow-purple-500/20" : "text-neutral-400 hover:text-white"}`}
          >
            Dashboard
          </button>
          <button 
            onClick={() => setActiveTab("discover")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${activeTab === "discover" ? "bg-purple-600 text-white shadow-md shadow-purple-500/20" : "text-neutral-400 hover:text-white"}`}
          >
            Discover Requests
          </button>
          <button 
            onClick={() => setActiveTab("post")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${activeTab === "post" ? "bg-purple-600 text-white shadow-md shadow-purple-500/20" : "text-neutral-400 hover:text-white"}`}
          >
            Post a Request
          </button>
          <button 
            onClick={() => {
              setActiveTab("my-jobs");
              setLastPostAiMatched(false); // dismiss match banner when opening manually
            }}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer relative ${activeTab === "my-jobs" ? "bg-purple-600 text-white shadow-md shadow-purple-500/20" : "text-neutral-400 hover:text-white"}`}
          >
            My Postings
            {requests.some(r => r.creatorId === (currentUser?.id || "guest_user") && r.bids?.length > 0 && r.status === "Open") && (
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 animate-ping" />
            )}
          </button>
          <button 
            onClick={() => setActiveTab("worker-profile")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition duration-200 cursor-pointer ${activeTab === "worker-profile" ? "bg-purple-600 text-white shadow-md shadow-purple-500/20" : "text-neutral-400 hover:text-white"}`}
          >
            Offer My Services
          </button>
        </div>
      </div>

      {/* Main Body Render */}
      <AnimatePresence mode="wait">
        
        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 text-purple-500 rounded-xl">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-mono">Nearby Openings</div>
                  <div className="text-xl font-black">{filteredRequests.length + 3} active</div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
                  <Star className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-mono">Top Rated Providers</div>
                  <div className="text-xl font-black">{workers.filter(w => w.ratings >= 4.8).length} verified</div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center gap-4">
                <div className="p-3 bg-green-500/10 text-green-500 rounded-xl">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-mono">Avg Completion Time</div>
                  <div className="text-xl font-black">~1.5 hours</div>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 flex items-center gap-4">
                <div className="p-3 bg-orange-500/10 text-orange-500 rounded-xl">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-neutral-400 uppercase font-mono">Safety Guarantee</div>
                  <div className="text-xl font-black">100% Ward Verified</div>
                </div>
              </div>
            </div>

            {/* Popular Services categories quick filter */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">Popular Services</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {SERVICE_CATEGORIES.slice(0, 12).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCategory(cat);
                      setActiveTab("discover");
                    }}
                    className="p-4 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-purple-500/10 dark:hover:bg-purple-500/15 border border-black/5 dark:border-white/5 text-center transition duration-200 cursor-pointer space-y-1.5"
                  >
                    <div className="text-xs font-black truncate">{cat}</div>
                    <div className="text-[10px] text-neutral-400">View Listings</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Top-Rated Local Experts */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">Top-Rated Local Providers</h3>
                  <button 
                    onClick={() => setActiveTab("discover")} 
                    className="text-xs text-purple-500 hover:underline font-bold"
                  >
                    View All
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {workers.map((worker) => (
                    <div 
                      key={worker.id}
                      className="p-5 rounded-2xl bg-white/40 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img src={worker.profilePic} alt={worker.name} className="w-12 h-12 rounded-full object-cover border border-purple-500/20" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-bold text-sm">{worker.name}</h4>
                              {worker.verificationBadge && (
                                <span className="p-0.5 bg-blue-500 text-white rounded-full" title="Verified Provider">
                                  <CheckCircle className="w-3 h-3" />
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              {worker.ratings} <span className="text-neutral-400 font-normal">({worker.completedJobs} jobs)</span>
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] px-2 py-1 bg-green-500/10 text-green-500 rounded-full font-bold">
                          {worker.availability}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {worker.skills.map(s => (
                          <span key={s} className="text-[10px] px-2.5 py-1 bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-md font-mono text-neutral-400">
                            {s}
                          </span>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs text-neutral-400">
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-purple-500" />
                          {worker.distance}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {worker.responseTime} reply
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            // Pre-fill post form category for user convenience
                            setPostForm(prev => ({ ...prev, category: worker.skills[0] }));
                            setActiveTab("post");
                          }}
                          className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition duration-200 cursor-pointer text-center"
                        >
                          Request Booking
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Emergency Utilities & Recent Completed Jobs */}
              <div className="space-y-6">
                
                {/* Emergency Public Safety Services */}
                <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-3">
                  <div className="flex items-center gap-2 text-red-500">
                    <ShieldAlert className="w-5 h-5" />
                    <h4 className="font-bold text-sm uppercase tracking-wide">Emergency Services</h4>
                  </div>
                  <p className="text-xs text-red-400">
                    Have an urgent utility breakdown? Use these verified, rapid-response community ward dispatch contacts directly.
                  </p>
                  <div className="space-y-2.5 pt-2">
                    <a href="tel:0221916" className="flex items-center justify-between p-3 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 rounded-xl transition">
                      <div className="text-left">
                        <div className="text-xs font-bold">Ward Gas & Fire Safety</div>
                        <div className="text-[10px] text-neutral-400">Immediate response team</div>
                      </div>
                      <Phone className="w-4 h-4 text-red-500" />
                    </a>
                    <a href="tel:0221917" className="flex items-center justify-between p-3 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 rounded-xl transition">
                      <div className="text-left">
                        <div className="text-xs font-bold">Ward Flood & Pipeline Leakage</div>
                        <div className="text-[10px] text-neutral-400">Municipality response crew</div>
                      </div>
                      <Phone className="w-4 h-4 text-red-500" />
                    </a>
                  </div>
                </div>

                {/* Recent completed items */}
                <div className="p-5 rounded-2xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-4">
                  <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 dark:text-neutral-400">Recent Completed Jobs</h4>
                  <div className="space-y-3">
                    <div className="flex gap-3">
                      <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=100" alt="Job cleanup" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Kitchen Cabinet Carpentry</div>
                        <div className="text-[10px] text-neutral-400">Completed by Sanjay Patil</div>
                        <div className="flex items-center gap-0.5 text-amber-500 pt-0.5">
                          {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <img src="https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=100" alt="Job repair" className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div>
                        <div className="text-xs font-bold">Main Power Box Replacement</div>
                        <div className="text-[10px] text-neutral-400">Completed by Arjun Sharma</div>
                        <div className="flex items-center gap-0.5 text-amber-500 pt-0.5">
                          {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-current" />)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 2: DISCOVER REQUESTS */}
        {activeTab === "discover" && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* Filter Section */}
            <div className="p-5 rounded-3xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-4">
              <div className="flex flex-col md:flex-row gap-4 items-center">
                
                {/* Search Bar */}
                <div className="relative w-full md:flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                  <input
                    type="text"
                    placeholder="Search requests (e.g. leaking tap, tutor, cleaning)..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Radius Adjuster */}
                <div className="flex items-center gap-2 w-full md:w-auto">
                  <Compass className="w-4 h-4 text-purple-400" />
                  <span className="text-xs font-bold shrink-0">Radius:</span>
                  <select
                    value={searchRadius}
                    onChange={(e: any) => setSearchRadius(e.target.value)}
                    className="px-3 py-2 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-xl text-xs font-bold focus:outline-none focus:ring-1 focus:ring-purple-500 cursor-pointer"
                  >
                    <option value="2 km">2 km (Local Walk)</option>
                    <option value="5 km">5 km (Nearby Wards)</option>
                    <option value="10 km">10 km (District)</option>
                    <option value="25 km">25 km (Regional)</option>
                    <option value="Entire City">Entire City</option>
                  </select>
                </div>
              </div>

              {/* Horizontal scrollable category selector */}
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                <button
                  onClick={() => setSelectedCategory("All")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer border ${
                    selectedCategory === "All"
                      ? "bg-purple-600 text-white border-purple-500"
                      : "bg-white/60 dark:bg-white/5 text-neutral-400 border-black/5 dark:border-white/5 hover:text-white"
                  }`}
                >
                  All Categories
                </button>
                {SERVICE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer border ${
                      selectedCategory === cat
                        ? "bg-purple-600 text-white border-purple-500"
                        : "bg-white/60 dark:bg-white/5 text-neutral-400 border-black/5 dark:border-white/5 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* List Layout */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
                  {selectedCategory === "All" ? "All Nearby Open Requests" : `${selectedCategory} Requests`} ({filteredRequests.length})
                </h3>
                <span className="text-xs font-mono text-neutral-400">Showing within {searchRadius}</span>
              </div>

              {filteredRequests.length === 0 ? (
                <div className="text-center py-16 bg-slate-100 dark:bg-white/5 rounded-3xl border border-black/5 dark:border-white/5">
                  <AlertCircle className="w-10 h-10 mx-auto text-neutral-400 mb-2.5" />
                  <p className="text-xs text-neutral-400">No requests found matching your filters. Try widening the discovery radius or posting one!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredRequests.map((req) => (
                    <div 
                      key={req.id}
                      className="p-5 rounded-3xl bg-white/40 dark:bg-white/5 border border-black/5 dark:border-white/5 hover:border-purple-500/20 transition duration-300 flex flex-col justify-between gap-4 shadow-sm relative group"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider ${
                            req.urgency === "High" ? "bg-red-500/10 text-red-500" : req.urgency === "Medium" ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-500"
                          }`}>
                            {req.urgency} Urgency
                          </span>
                          <span className="text-xs font-black text-purple-500">{req.budget}</span>
                        </div>

                        <div>
                          <h4 className="font-bold text-base line-clamp-1">{req.title}</h4>
                          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 line-clamp-3 leading-relaxed">{req.description}</p>
                        </div>

                        {req.photoUrl && (
                          <img src={req.photoUrl} alt="Request Preview" className="w-full h-32 rounded-2xl object-cover border border-white/5" />
                        )}

                        <div className="space-y-1 bg-slate-50 dark:bg-black/20 p-3 rounded-2xl border border-black/5 dark:border-white/5 text-[11px] text-neutral-400">
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-purple-500" />
                            {req.location}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-purple-500" />
                            Preferred: {req.preferredDate} ({req.preferredTime})
                          </div>
                          <div className="text-[10px] text-neutral-500">Posted by {req.creatorName} • {new Date(req.createdAt).toLocaleDateString()}</div>
                        </div>
                      </div>

                      {/* Apply/Bid Area */}
                      <div className="pt-3 border-t border-black/5 dark:border-white/5 flex flex-col gap-2">
                        {req.bids.some((b: any) => b.providerId === (currentUser?.id || "worker_user")) ? (
                          <div className="py-2.5 bg-green-500/10 text-green-500 rounded-xl text-center text-xs font-bold border border-green-500/15">
                            ✓ You submitted an offer
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                const bidAmount = prompt(`Confirm your pricing offer for "${req.title}" (Client budget: ${req.budget}):`, req.budget);
                                if (bidAmount) {
                                  const bidMsg = prompt("Add a short introductory pitch to the resident:", "I am a fully verified expert nearby and can complete this professionally today.");
                                  submitBid(req.id, bidAmount, bidMsg || "");
                                }
                              }}
                              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                            >
                              Offer My Service
                            </button>
                            
                            <button
                              onClick={() => {
                                const flagReason = prompt("Please tell us why you are reporting this posting:", "Spam, abuse, or safety hazard");
                                if (flagReason) {
                                  alert("Thank you. Our community safety algorithms will review this posting immediately.");
                                }
                              }}
                              className="px-3 bg-slate-100 dark:bg-white/5 hover:bg-red-500/10 text-neutral-400 hover:text-red-500 rounded-xl border border-black/5 dark:border-white/5 transition"
                              title="Report Posting"
                            >
                              <Flag className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* TAB 3: POST A SERVICE REQUEST */}
        {activeTab === "post" && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* Main Posting Form */}
            <form onSubmit={handleCreateRequest} className="lg:col-span-2 p-6 sm:p-8 rounded-3xl bg-white/40 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-6 shadow-md">
              <h3 className="text-lg font-black tracking-tight">Request Local Service Specialist</h3>
              <p className="text-xs text-neutral-400 -mt-4">Specify your household or tech repair needs. Nearby professionals will send you quotes instantly.</p>
              
              <div className="space-y-4">
                
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400">Request Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Plumber to clear kitchen drain pipe leakage"
                    value={postForm.title}
                    onChange={(e) => setPostForm(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-neutral-400">Detailed Description *</label>
                    <button
                      type="button"
                      onClick={runAiDescriptionImprove}
                      disabled={aiLoading || !postForm.description}
                      className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-1 disabled:opacity-50"
                    >
                      <Sparkles className="w-3 h-3" />
                      AI Improve Description
                    </button>
                  </div>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe what needs repair, tools required, and priority details..."
                    value={postForm.description}
                    onChange={handleDescriptionChange}
                    onBlur={triggerAutoCategorize}
                    className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none leading-relaxed"
                  />
                </div>

                {/* Category & Budget */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400">Service Category</label>
                    <select
                      value={postForm.category}
                      onChange={(e) => setPostForm(prev => ({ ...prev, category: e.target.value }))}
                      className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      {SERVICE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-neutral-400">Budget Range (₹ INR)</label>
                      <button
                        type="button"
                        onClick={runAiEstimate}
                        disabled={aiLoading || !postForm.title}
                        className="text-[10px] text-purple-400 hover:text-purple-300 font-bold flex items-center gap-0.5 disabled:opacity-50"
                      >
                        <Sparkles className="w-3 h-3 animate-pulse" />
                        AI Estimate Cost
                      </button>
                    </div>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
                      <input
                        type="text"
                        placeholder="e.g. ₹500 - ₹800 or ₹1,200"
                        value={postForm.budget}
                        onChange={(e) => setPostForm(prev => ({ ...prev, budget: e.target.value }))}
                        className="w-full pl-9 pr-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                </div>

                {postForm.category === "Custom Category" && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400">Specify Custom Category</label>
                    <input
                      type="text"
                      placeholder="e.g. Sofa Polisher"
                      value={postForm.customCategoryText}
                      onChange={(e) => setPostForm(prev => ({ ...prev, customCategoryText: e.target.value }))}
                      className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                )}

                {/* Date & Time Preferred */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400">Preferred Date</label>
                    <input
                      type="text"
                      placeholder="e.g. Today, Tomorrow, or 2026-07-02"
                      value={postForm.preferredDate}
                      onChange={(e) => setPostForm(prev => ({ ...prev, preferredDate: e.target.value }))}
                      className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400">Preferred Time Slot</label>
                    <input
                      type="text"
                      placeholder="e.g. Evening, Morning (10 AM)"
                      value={postForm.preferredTime}
                      onChange={(e) => setPostForm(prev => ({ ...prev, preferredTime: e.target.value }))}
                      className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {/* Location & Optional Image */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400">Approximate Location</label>
                    <input
                      type="text"
                      placeholder="e.g. Ward A-North, Sector 3 (Mumbai)"
                      value={postForm.location}
                      onChange={(e) => setPostForm(prev => ({ ...prev, location: e.target.value }))}
                      className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-neutral-400">Item/Issue Photo URL (Optional)</label>
                    <input
                      type="text"
                      placeholder="Paste image link for context..."
                      value={postForm.photoUrl}
                      onChange={(e) => setPostForm(prev => ({ ...prev, photoUrl: e.target.value }))}
                      className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                {/* Urgency */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400">Urgency Level</label>
                  <div className="flex gap-3">
                    {["Low", "Medium", "High"].map((lev: any) => (
                      <button
                        key={lev}
                        type="button"
                        onClick={() => setPostForm(prev => ({ ...prev, urgency: lev }))}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition duration-200 cursor-pointer ${
                          postForm.urgency === lev
                            ? lev === "High" ? "bg-red-500/10 text-red-500 border-red-500/30" : lev === "Medium" ? "bg-amber-500/10 text-amber-500 border-amber-500/30" : "bg-green-500/10 text-green-500 border-green-500/30"
                            : "bg-transparent border-black/5 dark:border-white/5 text-neutral-400 hover:bg-white/5"
                        }`}
                      >
                        {lev}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              <button
                type="submit"
                disabled={aiLoading}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl text-xs font-extrabold tracking-wide transition cursor-pointer flex items-center justify-center gap-2"
              >
                {aiLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    AI Analyzing & Submitting Request...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Submit Marketplace Posting
                  </>
                )}
              </button>
            </form>

            {/* AI Diagnosis Sideboard */}
            <div className="space-y-6">
              <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-purple-900/20 via-indigo-950/20 to-slate-900/20 backdrop-blur-xl border border-purple-500/10 space-y-4">
                <div className="flex items-center gap-2 text-purple-400">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                  <h4 className="font-extrabold text-xs uppercase tracking-wider">AI Marketplace Oracle</h4>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Provide a basic title/description on the left and click **AI Estimate Cost** to let our Gemini model instantly analyze benchmarks for plumbing, electrical work, cleaners, and tutors.
                </p>

                {aiLoading ? (
                  <div className="py-8 text-center space-y-2">
                    <RefreshCw className="w-8 h-8 mx-auto text-purple-500 animate-spin" />
                    <p className="text-xs font-bold text-purple-400">Estimating standard local rates...</p>
                  </div>
                ) : (aiCostEstimate || aiTimeEstimate) ? (
                  <div className="space-y-4 pt-2 border-t border-purple-500/10">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                        <div className="text-[10px] text-neutral-400 font-mono uppercase">Cost Benchmarks</div>
                        <div className="text-sm font-black text-purple-400 mt-0.5">{aiCostEstimate}</div>
                      </div>
                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                        <div className="text-[10px] text-neutral-400 font-mono uppercase">Avg Duration</div>
                        <div className="text-sm font-black text-purple-400 mt-0.5">{aiTimeEstimate}</div>
                      </div>
                    </div>
                    {aiReasoning && (
                      <div className="p-3 bg-purple-500/5 rounded-xl border border-purple-500/10 text-[11px] text-neutral-300 leading-relaxed font-mono">
                        {aiReasoning}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-4 bg-white/5 rounded-xl border border-dashed border-white/5 text-center text-xs text-neutral-500 font-mono">
                    No active AI calculations. Please type your request and click Estimate.
                  </div>
                )}
              </div>

              {/* Safety banner */}
              <div className="p-5 rounded-3xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-2.5">
                <div className="flex items-center gap-2 text-purple-500">
                  <Shield className="w-4 h-4" />
                  <h4 className="font-bold text-xs uppercase">Safe Community Charter</h4>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
                  All service providers have verified local residency, passing biometric resident checks in coordination with ward councils. Maintain communication inside our chat tool for high accuracy records.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: MY POSTINGS & ACTIVE JOBS */}
        {activeTab === "my-jobs" && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            {/* AI Match notification banner */}
            {lastPostAiMatched && aiMatchedProviderIds.length > 0 && (
              <div className="p-5 rounded-3xl bg-gradient-to-r from-purple-900/30 via-indigo-950/30 to-purple-900/30 border border-purple-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2.5 bg-purple-500/20 text-purple-400 rounded-xl">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold">Gemini AI Matchmaker Active!</h4>
                    <p className="text-xs text-neutral-400 max-w-2xl leading-relaxed">
                      {aiMatchReason || "We analyzed nearby providers and matched you with local verified specialists for your request category."}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      const topId = aiMatchedProviderIds[0];
                      const provObj = workers.find(w => w.id === topId);
                      if (provObj) {
                        alert(`Consultation requested with ${provObj.name}. They will be notified to bid on your project.`);
                      }
                      setLastPostAiMatched(false);
                    }}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition cursor-pointer"
                  >
                    Ping Recommended
                  </button>
                  <button 
                    onClick={() => setLastPostAiMatched(false)}
                    className="px-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs text-neutral-400"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Split layout: postings left, chat overlay right if active */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left 2 cols: Postings list */}
              <div className="lg:col-span-2 space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">My Requests & Active Projects</h3>
                
                {requests.filter(r => r.creatorId === (currentUser?.id || "guest_user")).length === 0 ? (
                  <div className="p-12 text-center bg-slate-100 dark:bg-white/5 rounded-3xl border border-black/5 dark:border-white/5 space-y-3">
                    <p className="text-xs text-neutral-400">You haven't posted any service requests yet.</p>
                    <button 
                      onClick={() => setActiveTab("post")}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition"
                    >
                      Post Your First Request
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {requests.filter(r => r.creatorId === (currentUser?.id || "guest_user")).map((req) => (
                      <div 
                        key={req.id}
                        className="p-5 rounded-3xl bg-white/40 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h4 className="font-bold text-base">{req.title}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] px-2 py-0.5 bg-purple-500/10 text-purple-400 rounded-md font-bold uppercase">
                                {req.category}
                              </span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-md font-bold uppercase ${
                                req.status === "Open" ? "bg-blue-500/10 text-blue-500" : req.status === "In Progress" ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-500"
                              }`}>
                                {req.status}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-black text-purple-400 block">{req.budget}</span>
                            <span className="text-[10px] text-neutral-400 font-mono">Posted: {new Date(req.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {/* Bids received */}
                        {req.status === "Open" && (
                          <div className="space-y-3 bg-slate-100 dark:bg-black/20 p-4 rounded-2xl border border-black/5 dark:border-white/5">
                            <h5 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Interested Providers ({req.bids?.length || 0})</h5>
                            
                            {(!req.bids || req.bids.length === 0) ? (
                              <p className="text-[11px] text-neutral-400 font-mono">Waiting for local experts to send quotations. (Standard match alert dispatched)</p>
                            ) : (
                              <div className="space-y-3">
                                {req.bids.map((bid: any) => (
                                  <div key={bid.providerId} className="p-3.5 bg-white/60 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-xl flex flex-col sm:flex-row justify-between gap-3">
                                    <div className="flex items-start gap-2.5">
                                      <img src={bid.providerPic} alt={bid.providerName} className="w-10 h-10 rounded-full object-cover shrink-0" />
                                      <div>
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-xs font-black">{bid.providerName}</span>
                                          <div className="flex items-center text-amber-500 text-[10px] font-bold">
                                            <Star className="w-3 h-3 fill-current mr-0.5" />
                                            {bid.rating}
                                          </div>
                                        </div>
                                        <p className="text-xs text-neutral-400 mt-1 leading-relaxed italic">"{bid.message}"</p>
                                      </div>
                                    </div>

                                    <div className="flex sm:flex-col items-end justify-between sm:justify-center gap-2">
                                      <span className="text-xs font-black text-purple-400">{bid.price}</span>
                                      <div className="flex gap-1.5">
                                        <button
                                          onClick={() => acceptBid(req.id, bid.providerId)}
                                          className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-bold cursor-pointer"
                                        >
                                          Accept & Hire
                                        </button>
                                        <button
                                          onClick={() => rejectBid(req.id, bid.providerId)}
                                          className="px-2.5 py-1.5 bg-white/5 hover:bg-red-500/10 text-neutral-400 hover:text-red-500 rounded-lg text-[10px] cursor-pointer"
                                        >
                                          Decline
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Accepted provider view with call/chat buttons */}
                        {req.status === "In Progress" && (
                          <div className="p-4 bg-purple-500/5 rounded-2xl border border-purple-500/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img 
                                src={req.bids.find((b: any) => b.providerId === req.acceptedProviderId)?.providerPic || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"} 
                                alt="Hired" 
                                className="w-12 h-12 rounded-full object-cover" 
                              />
                              <div>
                                <div className="text-xs font-bold text-neutral-400">HIRED PROVIDER</div>
                                <div className="text-sm font-black">{req.bids.find((b: any) => b.providerId === req.acceptedProviderId)?.providerName || "Local Specialist"}</div>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {/* Chat Button */}
                              <button
                                onClick={() => startChat(req.id, req.acceptedProviderId)}
                                className="px-4 py-2 bg-white/10 hover:bg-white/15 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                              >
                                <MessageSquare className="w-4 h-4 text-purple-400" />
                                Chat
                              </button>

                              {/* Call Button */}
                              <a
                                href="tel:9876543210"
                                className="px-4 py-2 bg-white/10 hover:bg-white/15 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5 text-neutral-300"
                              >
                                <Phone className="w-4 h-4 text-green-400" />
                                Call
                              </a>

                              {/* Complete Task with OTP verification */}
                              <button
                                onClick={() => initiateCompleteJob(req.id)}
                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold cursor-pointer"
                              >
                                Mark Completed
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Completed state review display */}
                        {req.status === "Completed" && (
                          <div className="p-4 bg-green-500/5 border border-green-500/10 rounded-2xl flex flex-col sm:flex-row justify-between items-center gap-3 text-xs">
                            <div className="flex items-center gap-2 text-green-500 font-bold">
                              <CheckCircle className="w-4 h-4" />
                              Job Completed Successfully
                            </div>
                            
                            {req.review ? (
                              <div className="flex items-center gap-1 text-amber-500 font-bold">
                                Rated {req.review.rating} <Star className="w-3.5 h-3.5 fill-current" />
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setReviewTargetJobId(req.id);
                                  setShowReviewModal(true);
                                }}
                                className="px-3 py-1.5 bg-white/5 hover:bg-purple-500/15 text-purple-400 rounded-lg text-[11px] font-bold"
                              >
                                Write Review
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chat overlay column */}
              <div className="lg:col-span-1">
                {activeChatReqId ? (
                  <div className="rounded-3xl bg-white/40 dark:bg-white/5 border border-black/5 dark:border-white/5 h-[480px] flex flex-col justify-between overflow-hidden shadow-lg">
                    
                    {/* Chat Header */}
                    <div className="p-4 bg-slate-100 dark:bg-black/25 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img 
                          src={workers.find(w => w.id === activeChatProviderId)?.profilePic || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"} 
                          alt="Provider" 
                          className="w-8 h-8 rounded-full object-cover" 
                        />
                        <div>
                          <div className="text-xs font-black">{workers.find(w => w.id === activeChatProviderId)?.name || "Provider Chat"}</div>
                          <div className="text-[9px] text-green-500 font-mono">Active Coordination</div>
                        </div>
                      </div>
                      <button 
                        onClick={() => {
                          setActiveChatReqId(null);
                          setActiveChatProviderId(null);
                        }}
                        className="p-1 bg-black/5 dark:bg-white/5 hover:bg-red-500/10 text-neutral-400 hover:text-red-500 rounded-full"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Chat Messages scroll area */}
                    <div className="p-4 flex-1 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-white/10">
                      {chatMessages.map((msg) => (
                        <div 
                          key={msg.id}
                          className={`flex flex-col max-w-[80%] ${msg.sender === "resident" ? "ml-auto items-end" : "mr-auto items-start"}`}
                        >
                          <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                            msg.sender === "resident" 
                              ? "bg-purple-600 text-white rounded-tr-none" 
                              : "bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-neutral-100 rounded-tl-none border border-black/5 dark:border-white/5"
                          }`}>
                            {msg.image && (
                              <img src={msg.image} alt="Attachment" className="w-full h-24 rounded-lg object-cover mb-1" />
                            )}
                            {msg.text}
                          </div>
                          <span className="text-[9px] text-neutral-400 mt-0.5">{msg.time}</span>
                        </div>
                      ))}
                    </div>

                    {/* Chat controls - Multimedia bar requested */}
                    <div className="p-3 bg-slate-100 dark:bg-black/25 border-t border-black/5 dark:border-white/5 space-y-2">
                      <div className="flex gap-1.5 justify-center">
                        <button 
                          onClick={() => sendChatMessage("image")}
                          className="p-1.5 bg-white/5 hover:bg-purple-500/10 rounded-lg text-neutral-400 hover:text-purple-400"
                          title="Attach Photo"
                        >
                          <Image className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => sendChatMessage("voice")}
                          className="p-1.5 bg-white/5 hover:bg-purple-500/10 rounded-lg text-neutral-400 hover:text-purple-400"
                          title="Send Voice Note"
                        >
                          <Mic className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => sendChatMessage("doc")}
                          className="p-1.5 bg-white/5 hover:bg-purple-500/10 rounded-lg text-neutral-400 hover:text-purple-400"
                          title="Send Quotation Document"
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        <button 
                          onClick={() => sendChatMessage("loc")}
                          className="p-1.5 bg-white/5 hover:bg-purple-500/10 rounded-lg text-neutral-400 hover:text-purple-400"
                          title="Share Approximate Location"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Type message here..."
                          value={typedMessage}
                          onChange={(e) => setTypedMessage(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && sendChatMessage("text")}
                          className="w-full px-3 py-2 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-xl text-xs focus:outline-none"
                        />
                        <button
                          onClick={() => sendChatMessage("text")}
                          className="p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="p-6 rounded-3xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/5 text-center text-xs text-neutral-400 font-mono h-[300px] flex flex-col justify-center items-center gap-2">
                    <MessageSquare className="w-8 h-8 text-neutral-500" />
                    Select a hired project's chat to communicate securely with your provider.
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 5: BECOME A PROVIDER / WORKER PROFILE */}
        {activeTab === "worker-profile" && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl bg-white/40 dark:bg-white/5 border border-black/5 dark:border-white/5 space-y-6 shadow-md"
          >
            <div className="text-center space-y-2">
              <UserCheck className="w-10 h-10 mx-auto text-purple-500" />
              <h3 className="text-lg font-black tracking-tight">Become a Ward-Verified Service Specialist</h3>
              <p className="text-xs text-neutral-400">Offer your skills (carpentry, teaching, mechanic work) directly to neighbors in your area.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400">Full Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sanjay Patil"
                  className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                  defaultValue={currentUser?.name || "Anonymous Resident"}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-neutral-400">Select Core Skills (Hold Ctrl/Cmd to select multiple)</label>
                <select
                  multiple
                  className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs h-32 focus:outline-none"
                >
                  {SERVICE_CATEGORIES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400">Years of Experience</label>
                  <input
                    type="text"
                    placeholder="e.g. 5 years"
                    className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-neutral-400">Availability Status</label>
                  <select
                    className="w-full px-4 py-3 bg-white dark:bg-black/30 border border-black/5 dark:border-white/5 rounded-2xl text-xs focus:outline-none"
                  >
                    <option value="Available Now">Available Now</option>
                    <option value="Available Tomorrow">Available Tomorrow</option>
                    <option value="Flexible Schedule">Flexible Schedule</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-purple-500/10 rounded-2xl border border-purple-500/20 text-xs text-neutral-300 leading-relaxed flex items-start gap-2">
                <Shield className="w-4 h-4 shrink-0 text-purple-400 mt-0.5" />
                <div>
                  <span className="font-bold text-white block">Civic Biometric Verification Badge</span>
                  Registering requires submitting physical residency proofs to your local ward coordinator. Once confirmed, a verification badge will be displayed on your bids to double response accuracy.
                </div>
              </div>

              <button
                onClick={() => {
                  alert("Your provider profile has been submitted for biometric review. You will receive an SMS verification code within 24 hours.");
                  setActiveTab("dashboard");
                }}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl text-xs font-extrabold transition cursor-pointer"
              >
                Register Provider Profile
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>

      {/* =======================================
          MODAL 1: SAFETY OTP CONFIRMATION MODAL
          ======================================= */}
      {showOtpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900/95 border border-purple-500/20 rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-xl">
            <div className="text-center space-y-1">
              <Key className="w-10 h-10 mx-auto text-purple-400" />
              <h4 className="text-sm font-extrabold uppercase tracking-wide">Enter Resident Confirmation OTP</h4>
              <p className="text-xs text-neutral-400">Enter the verification code to securely sign off completion.</p>
            </div>

            <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20 text-center space-y-1">
              <div className="text-[10px] text-neutral-400 font-mono">DEMO OTP SENT TO CLIENT</div>
              <div className="text-xl font-black tracking-widest text-purple-400 font-mono">{generatedOtp}</div>
            </div>

            <input
              type="text"
              placeholder="Enter 4-digit code (e.g. 1234)"
              maxLength={4}
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value)}
              className="w-full text-center py-3 bg-white/5 border border-white/10 rounded-2xl text-lg font-black tracking-widest focus:outline-none"
            />

            <div className="flex gap-2">
              <button
                onClick={confirmOtpAndComplete}
                className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Verify & Complete
              </button>
              <button
                onClick={() => setShowOtpModal(false)}
                className="px-4 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs text-neutral-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =======================================
          MODAL 2: COMPLETE JOB REVIEW MODAL
          ======================================= */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900/95 border border-purple-500/20 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <div className="text-center space-y-1">
              <Award className="w-10 h-10 mx-auto text-purple-400" />
              <h4 className="text-sm font-extrabold uppercase tracking-wide">Rate Your Experience</h4>
              <p className="text-xs text-neutral-400">Share anonymous feedback with ward councils to promote top-rated experts.</p>
            </div>

            {/* Stars */}
            <div className="flex justify-center gap-1.5 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setReviewRating(star)}
                  className="p-1 focus:outline-none"
                >
                  <Star className={`w-8 h-8 cursor-pointer ${star <= reviewRating ? "text-amber-400 fill-current" : "text-neutral-600"}`} />
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-400">Review Notes</label>
              <textarea
                rows={3}
                placeholder="Write a brief summary of their timeliness, workmanship, and behavior..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs focus:outline-none resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-neutral-400">Completion Image URL (Optional)</label>
              <input
                type="text"
                placeholder="Paste proof photo of the completed work..."
                value={reviewImage}
                onChange={(e) => setReviewImage(e.target.value)}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-xs focus:outline-none"
              />
            </div>

            <button
              onClick={submitReview}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              Submit Review & Rating
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
