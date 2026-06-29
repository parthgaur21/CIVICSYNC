import { IssueReport } from "./types";

export const MOCK_REPORTS: IssueReport[] = [
  {
    id: "rep-1",
    title: "Major Pothole on Linking Road, Bandra West",
    description: "Extremely deep and wide potholes right in the middle of the high-speed lane on Linking Road near National College. It causes local auto-rickshaws and bikes to swerve dangerously, posing a severe risk of skid accidents. Already two motorbikes slipped here this morning.",
    category: "Pothole",
    severity: "High",
    severityExplanation: "Located on a high-density arterial road in Mumbai, causing immediate swerving hazards for two-wheelers and auto-rickshaws, increasing high-speed crash risks.",
    department: "BMC Road & Traffic Department",
    location: "Linking Road near National College, Bandra West, Mumbai, Maharashtra",
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400",
    complaintText: "To,\nThe Ward Officer,\nBrihanmumbai Municipal Corporation (BMC) H-West Ward\n\nSubject: Urgent Attention Required: Dangerous Pothole near National College, Bandra West\n\nDear Sir/Madam,\n\nI am writing to formally register a public hazard report regarding a deep pothole located in the middle of Linking Road. It is causing extreme swerving hazards for active commuters, especially two-wheelers.\n\nKindly dispatch road repair crews to patch the crater immediately before any fatal incidents occur.\n\nSincerely,\nLocal Bandra Resident",
    createdAt: "2026-06-20T08:30:00.000",
    status: "Under Review",
    upvotes: 42,
    verificationCount: 18,
    comments: [
      {
        id: "c-1-1",
        author: "Sarah Fernandes",
        text: "I hit this pothole on my scooter yesterday! The alignment is completely off now. BMC needs to fix this before the monsoon intensifies.",
        createdAt: "2026-06-20T10:15:00.000"
      },
      {
        id: "c-1-2",
        author: "Rajesh Kulkarni",
        text: "H-West Ward officer was active on Twitter yesterday, hopefully they notice this direct formal filing.",
        createdAt: "2026-06-21T14:22:00.000"
      }
    ],
    verifications: [
      {
        id: "v-1-1",
        user: "Sarah Fernandes",
        status: "corroborated",
        notes: "Confirmed, it's about 7-8 inches deep and filled with water.",
        createdAt: "2026-06-20T10:16:00.000"
      }
    ]
  },
  {
    id: "rep-2",
    title: "Ruptured Water Main Pipeline on MG Road",
    description: "Potable drinking water has been gushing out from under the pavement near MG Road Metro Station at very high pressure. It has flooded the walking pavement, wasting thousands of liters of clean water, and starting to erode the foundation of the nearby commercial plaza.",
    category: "Water Leakage",
    severity: "Critical",
    severityExplanation: "High-pressure utility water pipe rupture causing flooding, severe drinking water waste in Bangalore, and risk of sidewalk subsidence near a busy metro station.",
    department: "BWSSB (Bangalore Water Supply Board)",
    location: "MG Road near Metro Station, Bengaluru, Karnataka",
    imageUrl: "https://images.unsplash.com/photo-1542013936693-8848e5740a7a?auto=format&fit=crop&q=80&w=400",
    complaintText: "To,\nThe Assistant Executive Engineer,\nBangalore Water Supply and Sewerage Board (BWSSB)\n\nSubject: EMERGENCY: Major Water Main Rupture on MG Road Near Metro Station\n\nDear Sir/Madam,\n\nWe urgently request water containment and pipe repair crews at MG Road immediately. A major water main pipeline has ruptured, flooding the metro sidewalk and wasting valuable drinking water.\n\nThank you for your immediate action.\n\nSincerely,\nConcerned Citizen",
    createdAt: "2026-06-22T06:12:00.000",
    status: "In Progress",
    upvotes: 78,
    verificationCount: 34,
    comments: [
      {
        id: "c-2-1",
        author: "Karthik Gowda",
        text: "Traffic police placed barricades, but water is still leaking heavily. Pressure in nearby residential lines has gone completely zero.",
        createdAt: "2026-06-22T08:00:00.000"
      }
    ],
    verifications: [
      {
        id: "v-2-1",
        user: "Karthik Gowda",
        status: "corroborated",
        notes: "The whole metro stairs landing is waterlogged.",
        createdAt: "2026-06-22T08:02:00.000"
      }
    ]
  },
  {
    id: "rep-3",
    title: "Illegal Garbage Dumping & Debris at Connaught Place Outer Ring",
    description: "Someone left dozens of construction bags, heavy cement concrete lumps, and hazardous plastic waste directly behind the G-Block retail lane. Liquid waste is seeping into nearby plantation beds, creating severe stink and public health concerns in India's premier commercial circle.",
    category: "Garbage Dump",
    severity: "High",
    severityExplanation: "Illegal commercial dump in a highly visited public plaza, blocking pedestrian thoroughfares and posing public health risks due to organic waste rotting.",
    department: "NDMC Sanitation Department",
    location: "Connaught Place Block G Outer Ring, New Delhi",
    imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=400",
    complaintText: "To,\nThe Chief Health Officer,\nNew Delhi Municipal Council (NDMC)\n\nSubject: Urgent Removal of Illegal Waste Dump at Connaught Place G-Block\n\nDear Sir,\n\nThis grievance is logged to request immediate sanitation dispatch at Connaught Place Block G Outer Ring. Commercial building waste and dry trash has been illegally piled, causing extreme stink and blocking pedestrian flow.\n\nThank you,\nLocal Shopowner Association",
    createdAt: "2026-06-21T15:45:00.000",
    status: "Reported",
    upvotes: 29,
    verificationCount: 9,
    comments: [
      {
        id: "c-3-1",
        author: "Amit Sharma",
        text: "CP is supposed to be the heart of Delhi, yet commercial restorers dump trash openly at night. NDMC must check shop CCTV cameras and fine them.",
        createdAt: "2026-06-21T17:30:00.000"
      }
    ],
    verifications: []
  },
  {
    id: "rep-4",
    title: "Completely Dark Streetlamp on JM Road, Pune",
    description: "The overhead street light in front of Sambhaji Park entrance on JM Road has been dead for four consecutive days. The pathway gets extremely dark, and because of tree roots lifting the paving slabs, many senior citizens have tripped and sustained injuries.",
    category: "Damaged Streetlight",
    severity: "Medium",
    severityExplanation: "Substantially dark zone on a major pedestrian route, elevating risk of injuries due to uneven walkways and local security worries.",
    department: "PMC Electrical Department",
    location: "Jangali Maharaj Road, Sambhaji Park Entrance, Pune, Maharashtra",
    imageUrl: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&q=80&w=400",
    complaintText: "To,\nThe Executive Engineer (Electrical),\nPune Municipal Corporation (PMC)\n\nSubject: Restoring Faulty Streetlights Near Sambhaji Park, JM Road\n\nDear Sir/Madam,\n\nThe streetlamp immediately adjacent to the primary gate of Sambhaji Park has malfunctioned. This creates dark corridors where citizens are tripping on elevated tree root blockages.\n\nKindly replace the LED fitting and check local junction box cables.\n\nWarm regards,\nPune Resident",
    createdAt: "2026-06-18T21:00:00.000",
    status: "Resolved",
    upvotes: 18,
    verificationCount: 12,
    comments: [
      {
        id: "c-4-1",
        author: "Vikram Joshi",
        text: "Update: PMC electrical van arrived this morning and successfully replaced the luminaire. The JM Road walking pathway is safe and bright again! Thanks to this system.",
        createdAt: "2026-06-20T09:00:00.000"
      }
    ],
    verifications: [
      {
        id: "v-4-1",
        user: "Vikram Joshi",
        status: "corroborated",
        notes: "Fixed and fully lit now.",
        createdAt: "2026-06-20T09:01:00.000"
      }
    ]
  },
  {
    id: "rep-5",
    title: "Clogged Stormwater Drain & Water Logging on Anna Salai",
    description: "A major storm drain filter is entirely choked with plastic bottles and street dirt right before the Gemini Flyover. With the rain starting, water has logged up to 1.5 feet, slowing Chennai traffic to a absolute crawl.",
    category: "Water Leakage",
    severity: "High",
    severityExplanation: "Severe rainwater drainage blockage causing rapid flooding on a critical Chennai transit corridor.",
    department: "GCC (Greater Chennai Corporation) Works",
    location: "Anna Salai Road near Gemini Flyover, Chennai, Tamil Nadu",
    imageUrl: "https://images.unsplash.com/photo-1542013936693-8848e5740a7a?auto=format&fit=crop&q=80&w=400",
    complaintText: "To,\nThe Commissioner,\nGreater Chennai Corporation (GCC)\n\nSubject: Immediate Desilting Required: Stormwater Drain near Gemini Flyover\n\nDear Sir,\n\nThe main stormwater inlet near Gemini Flyover is choked with municipal solid waste. Traffic is crawling in waterlogged lanes. We request immediate desilting and trash removal.\n\nSincerely,\nLocal Commuter",
    createdAt: "2026-06-19T10:15:00.000",
    status: "Scheduled",
    upvotes: 24,
    verificationCount: 6,
    comments: [],
    verifications: []
  },
  {
    id: "rep-6",
    title: "Overflowing Public Dustbins on Banjara Hills Road No. 12",
    description: "The primary municipal waste collection bin has started overflowing with food stall leftovers. Stray dogs and cows are tearing the plastic garbage bags, dispersing waste all over the road. There is a terrible smell affecting nearby housing societies.",
    category: "Garbage Dump",
    severity: "Medium",
    severityExplanation: "Hygiene and sanitation hazard in residential neighborhood, drawing stray animals and blocking half a driving lane.",
    department: "GHMC Sanitation Division",
    location: "Road No. 12, Banjara Hills, Hyderabad, Telangana",
    imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=400",
    complaintText: "To,\nThe Deputy Commissioner,\nGreater Hyderabad Municipal Corporation (GHMC) Khairatabad Circle\n\nSubject: Removal of Choked Municipal Trash Dump at Road No. 12, Banjara Hills\n\nDear Sir,\n\nThe municipal dustbin on Banjara Hills Road No. 12 is overloaded. Scurrying pests are ripping waste, spreading it across public walkways. Kindly arrange an immediate clearance truck.\n\nSincerely,\nBanjara Hills Residents Welfare Association",
    createdAt: "2026-06-22T13:40:00.000",
    status: "Under Review",
    upvotes: 15,
    verificationCount: 4,
    comments: [],
    verifications: []
  },
  {
    id: "rep-7",
    title: "Lost Leather Wallet near Bandra Reclamation Joggers Park",
    description: "I lost my brown leather Tommy Hilfiger wallet this morning around 7:30 AM while jogging at the Reclamation Park. It contains my Aadhaar Card, Driving License, and some cash. If anyone finds it, please comment or reach out!",
    category: "Lost & Found",
    severity: "Low",
    severityExplanation: "Personal asset loss without imminent physical infrastructure danger. Categorized as Low severity.",
    department: "Municipal Lost & Found Cell",
    location: "Bandra Reclamation Joggers Park, Bandra West, Mumbai, Maharashtra [Lat: 19.05500, Lng: 72.82500]",
    imageUrl: "https://images.unsplash.com/photo-1627124357773-41a19ab57901?auto=format&fit=crop&q=80&w=400",
    complaintText: "Notice of Lost Property:\n\nLost brown leather Tommy Hilfiger wallet near Bandra Reclamation Joggers Park around 7:30 AM on June 25th, 2026.\n\nContains essential government cards. Kindly contact the Ward Office or update this listing if found.",
    createdAt: "2026-06-25T07:45:00.000",
    status: "Reported",
    upvotes: 12,
    verificationCount: 2,
    comments: [
      {
        id: "c-7-1",
        author: "Meera Sen",
        text: "I was jogging there at 8 AM. Didn't see it, but I've asked the park security supervisor to keep an eye out.",
        createdAt: "2026-06-25T09:12:00.000"
      }
    ],
    verifications: []
  },
  {
    id: "rep-8",
    title: "Found Black Keys with Red Tag near MG Road Metro Station",
    description: "Found a bunch of keys (including a car key and 2 small brass keys) with a red 'Remove Before Flight' tag. They were lying on the metro stairs near Exit 3 of MG Road Metro Station. Left them with the metro customer helpdesk station supervisor.",
    category: "Lost & Found",
    severity: "Low",
    severityExplanation: "Found public property deposited in safe keeping. Low public physical hazard.",
    department: "Metro Transit Lost & Found",
    location: "MG Road Metro Station Exit 3, Bengaluru, Karnataka [Lat: 12.93600, Lng: 77.62500]",
    imageUrl: "https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&q=80&w=400",
    complaintText: "Found Property Logged:\n\nBunch of keys with red keychain tag discovered near Exit 3 stairs, MG Road Metro Station.\n\nHanded over directly to Bangalore Metro Station Master desk.",
    createdAt: "2026-06-24T17:10:00.000",
    status: "Resolved",
    upvotes: 8,
    verificationCount: 3,
    comments: [],
    verifications: [
      {
        id: "v-8-1",
        user: "BMRCL Staff",
        status: "corroborated",
        notes: "Confirmed. Keys are currently secured in the Station Master's safe box, waiting for the owner to claim them.",
        createdAt: "2026-06-24T18:00:00.000"
      }
    ]
  }
];

export const QUICK_TEMPLATES = [
  {
    name: "Typical Urban Pothole",
    description: "Deep crater on S.V. Road near Milan Subway causing severe alignment shocks for cars and rickshaws.",
    category: "Pothole",
    location: "S.V. Road, Santacruz West, Mumbai, Maharashtra",
    imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Clogged Drainage & Waterlogging",
    description: "Koramangala 80 Feet Road drainage overflowing. Water has entered commercial basements and smells heavily.",
    category: "Water Leakage",
    location: "Koramangala 80 Feet Road, Bengaluru, Karnataka",
    imageUrl: "https://images.unsplash.com/photo-1542013936693-8848e5740a7a?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Commercial Trash Pile on Footpath",
    description: "Large piles of packaging cardboard and plastic bubble wrap blocking pedestrian sidewalks completely near Karol Bagh metro.",
    category: "Garbage Dump",
    location: "Karol Bagh Market, New Delhi",
    imageUrl: "https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Flickering/Broken Streetlamp",
    description: "Streetlight opposite Sambhaji Park on FC Road has been broken and flickering continuously, causing safety issues.",
    category: "Damaged Streetlight",
    location: "FC Road, Shivajinagar, Pune, Maharashtra",
    imageUrl: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&q=80&w=400"
  },
  {
    name: "Lost/Found Item Notice",
    description: "Lost blue laptop backpack containing college notebooks and a blue steel water flask on the seating benches at Connaught Place G-Block.",
    category: "Lost & Found",
    location: "Connaught Place G-Block, New Delhi [Lat: 28.63050, Lng: 77.22100]",
    imageUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=400"
  }
];
