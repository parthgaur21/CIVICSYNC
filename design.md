# Civic Sync: Smart Urban Incident Reporting Platform

Civic Sync is a full-stack web application designed to empower citizens by automating public hazard reporting, classifying issues with vision models, and mapping them dynamically on an interactive GIS layout.

---

## 1. Architectural Overview

The application utilizes a robust **Client-Server (Full-Stack)** architecture built on **Vite**, **React 18+**, **Express**, and the **Gemini 1.5/2.0/3.5 Flash** models (via `@google/genai`).

```
┌────────────────────────────────────────────────────────┐
│                      Client (SPA)                      │
│  - React 18 / Tailwind CSS                             │
│  - Interactive Leaflet.js GIS Mapping System           │
│  - Real-time Local State Persistence (localStorage)     │
└───────────────────────────┬────────────────────────────┘
                            │ (POST /api/classify)
                            ▼
┌────────────────────────────────────────────────────────┐
│                     Express Server                     │
│  - Asset delivery & Vite middleware                    │
│  - API proxies for secure server-side Gemini SDK execution│
│  - Intelligent Kanpur/Lucknow municipal address router │
│  - Resilient retry engine with exponential backoff    │
└───────────────────────────┬────────────────────────────┘
                            │ (gRPC / HTTPS)
                            ▼
┌────────────────────────────────────────────────────────┐
│                   Gemini Vision API                    │
│  - Structured JSON classification output               │
│  - Image analysis for severity & damage categories     │
│  - Dynamic, professional grievance letter generator   │
└────────────────────────────────────────────────────────┘
```

---

## 2. Key System Modules

### A. AI Vision & Issue Analyzer
* **Input Handling**: Supports image uploads (converted to base64 on-the-fly) and geolocation/incident details.
* **Structured Generation**: Prompts the Gemini model to return clean JSON response payloads, specifying:
  * Short descriptive title
  * Unified category classification (`Pothole`, `Garbage Dump`, `Water Leakage`, `Damaged Streetlight`, etc.)
  * Hazard severity levels (`Critical`, `High`, `Medium`, `Low`) paired with explicit contextual logic
  * Recommended municipality departments for rapid action
  * A formal, highly polished, legal-style draft complaint letter

### B. High-Reliability Upstream Retry Mechanism
To handle high-traffic spikes and standard cloud limits, the server features a resilient **Exponential Backoff Engine**:
* Detects transient HTTP codes `503` (Service Unavailable/Overloaded), `429` (Rate Limits), and temporal socket timeouts.
* Initiates a dynamic retry chain up to 3 times with progressive delays (`1200ms -> 2400ms -> 4800ms`), ensuring high uptime for citizen reporting workflows.
* Features automatic local failover templates in case of persistent internet/API dropouts.

### C. Smart Municipal Router
Enforces clean, professional correspondence with actual municipal corporations instead of placeholder bracket systems:
* **Enforced Localities**: Special triggers match regional inputs (such as "Kanpur" or "Lucknow") to address reports directly to official local bodies (e.g., **Kanpur Nagar Nigam** and **Lucknow Nagar Nigam**, Uttar Pradesh).
* **Placeholder Stripping**: Sanitizes incoming texts to replace elements like `[City]`, `[Your Name]`, or `[State]` with local human sign-offs (e.g., "Concerned Citizen", "Local Resident Area").

### D. Interactive GIS Leaflet Canvas
* **Dynamic Coordinates Generation**: Resolves arbitrary location inputs (e.g., Pine St, Sunset Park, Kanpur) into absolute geographic coordinates, dispersing co-located incidents with an algorithmic hash-based spacing offset to prevent marker overlapping.
* **Glow-pulsing Hotspots**: Utilizes custom CSS vectors on dark tile styles to color-code incident markers depending on severity levels (e.g., pulsing ruby-rose colors for `Critical` risks).

---

## 3. Technology Stack & Libraries

* **Framework**: React 18 with TypeScript and Vite
* **Styling**: Tailwind CSS (with highly customized neutral palettes and dark theme gradients)
* **Animation**: Framer Motion (`motion/react`) for fluid component state transitions
* **Data Visualizations**: `recharts` for civic status dashboards and department distribution analytics
* **Mapping**: Dynamic Leaflet.js script loading for zero-overhead client integration
* **Icons**: `lucide-react` for aesthetic visual feedback
