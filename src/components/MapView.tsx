import React, { useEffect, useRef, useState } from "react";
import { APIProvider, Map, AdvancedMarker, Pin, InfoWindow, useAdvancedMarkerRef } from "@vis.gl/react-google-maps";
import { IssueReport } from "../types";
import { 
  Info, 
  Sparkles, 
  MapPin, 
  Flame, 
  Layers, 
  Route, 
  ZoomIn, 
  ZoomOut, 
  Compass, 
  Activity, 
  ShieldAlert, 
  Cpu, 
  ChevronRight, 
  CheckCircle2, 
  Clock,
  Shield,
  Eye,
  Check,
  RefreshCw
} from "lucide-react";
import { cleanAddressForDisplay, getCoordinatesForLocation } from "../utils";
import { useRewards } from "./RewardsContext";
import { useTheme } from "./ThemeContext";
import { motion, AnimatePresence } from "motion/react";

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY.trim().startsWith("AIza");

interface MapViewProps {
  reports: IssueReport[];
}

export default function MapView({ reports }: MapViewProps) {
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const { theme } = useTheme();

  // Compute starting center based on reports or default to Bandra West
  let center = { lat: 19.0600, lng: 72.8360 };
  if (reports.length > 0) {
    center = getCoordinatesForLocation(reports[0].location, reports[0].id);
  }

  return (
    <div className="bg-white/95 dark:bg-[#0b0819]/60 border border-slate-200 dark:border-purple-500/10 p-5 rounded-3xl space-y-4 shadow-xl dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] flex flex-col h-full min-h-[500px] backdrop-blur-xl relative overflow-hidden">
      {/* Background ambient mesh */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 dark:bg-purple-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDuration: "10s" }} />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/5 dark:bg-cyan-500/5 rounded-full blur-3xl pointer-events-none animate-pulse" style={{ animationDuration: "14s" }} />

      <div className="flex justify-between items-center relative z-10">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-neutral-400 bg-clip-text text-transparent font-display font-bold">
              AI-Powered Tactical Map
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400">Live geo-spatial coordinates mapping critical municipal hazard threats</p>
        </div>
        <div className="bg-slate-100 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 px-3.5 py-1.5 rounded-xl text-slate-600 dark:text-neutral-400 text-xs font-semibold font-mono tracking-wider flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-emerald-500 dark:text-purple-400 animate-pulse" />
          <span>PLOTTED: <strong className="text-slate-800 dark:text-white font-black">{reports.length}</strong></span>
        </div>
      </div>

      <div className="flex-1 w-full bg-slate-100 dark:bg-slate-950 rounded-2xl overflow-hidden relative border border-slate-200 dark:border-white/5 min-h-[400px]">
        {hasValidKey ? (
          <APIProvider apiKey={API_KEY} version="weekly">
            <div className="w-full h-full min-h-[400px]" style={{ height: "100%" }}>
              <Map
                defaultCenter={center}
                defaultZoom={reports.length > 1 ? 12 : 14}
                gestureHandling={"greedy"}
                mapId="CIVIC_SYNC_DASHBOARD_MAP"
                internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
                style={{ width: "100%", height: "100%" }}
              >
                {reports.map((report) => {
                  const pos = getCoordinatesForLocation(report.location, report.id);
                  let pinColor = "#fb923c"; // orange
                  if (report.severity === "Critical") pinColor = "#f43f5e"; // rose
                  else if (report.status === "Resolved") pinColor = "#10b981"; // emerald

                  return (
                    <GoogleMarkerWithWindow
                      key={report.id}
                      position={pos}
                      report={report}
                      pinColor={pinColor}
                      isOpen={activeReportId === report.id}
                      onOpen={() => { setActiveReportId(report.id); }}
                      onClose={() => { setActiveReportId(null); }}
                    />
                  );
                })}
              </Map>
            </div>
          </APIProvider>
        ) : (
          <LeafletMapView reports={reports} />
        )}

        {/* Informational upgrade badge */}
        {!hasValidKey && (
          <div className="absolute bottom-3 left-3 right-3 bg-slate-950/90 backdrop-blur-md border border-white/5 p-3 py-2 rounded-xl text-[10px] text-neutral-400 z-[999] flex items-center justify-between shadow-2xl">
            <div className="flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>
                Google Maps Vector API key is missing. Reverted to <strong className="text-purple-300">Advanced Leaflet Mode</strong> with custom clustering, route flowing and thermal heatmaps.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Marker with InfoWindow custom component for React Google Maps SDK
interface MarkerWithWindowProps {
  key?: string;
  position: { lat: number; lng: number };
  report: any;
  pinColor: string;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

function GoogleMarkerWithWindow({ position, report, pinColor, isOpen, onOpen, onClose }: MarkerWithWindowProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker ref={markerRef} position={position} onClick={onOpen}>
        <Pin background={pinColor} borderColor="#ffffff" glyphColor="#ffffff" scale={0.95} />
      </AdvancedMarker>
      {isOpen && (
        <InfoWindow anchor={marker} onCloseClick={onClose} minWidth={240}>
          <div className="bg-[#171717] text-white p-2 rounded-lg font-sans text-xs">
            <div className="font-bold text-[13px] leading-tight text-white mb-1.5">{report.title}</div>
            
            <div className="flex gap-1.5 flex-wrap mb-2">
              <span className="bg-emerald-400/10 text-emerald-300 text-[9px] font-bold px-1.5 py-0.5 rounded border border-emerald-400/15 uppercase">
                {report.category}
              </span>
              <span className="bg-rose-400/10 text-rose-300 text-[9px] font-bold px-1.5 py-0.5 rounded border border-rose-400/15 uppercase">
                {report.severity}
              </span>
            </div>

            <div className="text-[10px] text-neutral-400 mb-1.5">
              <span>Status: </span>
              <span className={`font-bold uppercase ${report.status === "Resolved" ? "text-emerald-400" : "text-amber-400"}`}>
                {report.status}
              </span>
            </div>

            <div className="text-[9px] text-neutral-300 border-t border-neutral-800 pt-1.5 flex items-start gap-1">
              <MapPin className="w-3 h-3 text-purple-400 shrink-0 mt-0.5" />
              <span className="leading-snug">{cleanAddressForDisplay(report.location)}</span>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

// Leaflet fallback layout
function LeafletMapView({ reports }: { reports: IssueReport[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const tileLayerRef = useRef<any>(null);
  const { theme } = useTheme();
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [libsLoaded, setLibsLoaded] = useState(false);

  // Map settings
  const [viewMode, setViewMode] = useState<"pins" | "heatmap">("pins");
  const [clusteringEnabled, setClusteringEnabled] = useState(true);
  const [showRoutes, setShowRoutes] = useState(true);

  // Incident selection
  const [activeReport, setActiveReport] = useState<IssueReport | null>(null);
  const [hoveredReport, setHoveredReport] = useState<IssueReport | null>(null);

  // Mock repair dispatch tracking
  const [droneDispatching, setDroneDispatching] = useState(false);
  const [dispatchProgress, setDispatchProgress] = useState(0);
  const [droneSuccess, setDroneSuccess] = useState(false);

  // Consume optional rewards context
  let rewardsContext: any = null;
  try {
    rewardsContext = useRewards();
  } catch (err) {
    // Context unavailable, ignore safely
  }

  // Load Leaflet & required plugins sequentially
  useEffect(() => {
    let active = true;

    // Core Leaflet CSS
    const cssId = "leaflet-css-cdn";
    if (!document.getElementById(cssId)) {
      const link = document.createElement("link");
      link.id = cssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    // MarkerCluster CSS
    const clusterCssId = "leaflet-cluster-css";
    if (!document.getElementById(clusterCssId)) {
      const link = document.createElement("link");
      link.id = clusterCssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.css";
      document.head.appendChild(link);
    }

    const clusterThemeCssId = "leaflet-cluster-theme-css";
    if (!document.getElementById(clusterThemeCssId)) {
      const link = document.createElement("link");
      link.id = clusterThemeCssId;
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet.markercluster@1.4.1/dist/MarkerCluster.Default.css";
      document.head.appendChild(link);
    }

    const loadScripts = async () => {
      try {
        // 1. Leaflet Core JS
        await loadSingleScript("leaflet-core-js", "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js");
        if (!active) return;

        // 2. Leaflet Heatmap Plugin
        await loadSingleScript("leaflet-heat-js", "https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js");
        if (!active) return;

        // 3. Leaflet MarkerCluster Plugin
        await loadSingleScript("leaflet-cluster-js", "https://unpkg.com/leaflet.markercluster@1.4.1/dist/leaflet.markercluster.js");
        if (!active) return;

        setLibsLoaded(true);
      } catch (err) {
        console.warn("Failed to load map libraries dynamically:", err);
      }
    };

    loadScripts();

    return () => {
      active = false;
    };
  }, []);

  const loadSingleScript = (id: string, src: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      let script = document.getElementById(id) as HTMLScriptElement;
      if (script) {
        // If loaded, resolve immediately
        const L = (window as any).L;
        if (L) {
          if (id === "leaflet-core-js") { resolve(); return; }
          if (id === "leaflet-heat-js" && L.heatLayer) { resolve(); return; }
          if (id === "leaflet-cluster-js" && L.markerClusterGroup) { resolve(); return; }
        }
        
        script.addEventListener("load", () => resolve());
        script.addEventListener("error", (e) => reject(e));
        return;
      }

      script = document.createElement("script");
      script.id = id;
      script.src = src;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = (e) => reject(e);
      document.body.appendChild(script);
    });
  };

  // Initialize Map Instance
  useEffect(() => {
    if (!libsLoaded || !containerRef.current || mapInstance) return;

    const L = (window as any).L;
    if (!L) return;

    let initialCenter = { lat: 19.0600, lng: 72.8360 };
    if (reports.length > 0) {
      initialCenter = getCoordinatesForLocation(reports[0].location, reports[0].id);
    }

    try {
      const map = L.map(containerRef.current, {
        center: [initialCenter.lat, initialCenter.lng],
        zoom: reports.length > 1 ? 12 : 14,
        zoomControl: false, // We supply beautiful custom glass buttons instead
        attributionControl: false,
      });

      const tileUrl = theme === "light"
        ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

      const tileLayer = L.tileLayer(tileUrl, {
        subdomains: "abcd",
        maxZoom: 20,
      }).addTo(map);

      tileLayerRef.current = tileLayer;

      // Handle Map Size Invalidation automatically when viewport size updates
      const resizeObserver = new ResizeObserver(() => {
        map.invalidateSize();
      });
      resizeObserver.observe(containerRef.current);

      setMapInstance(map);

      return () => {
        resizeObserver.disconnect();
        try {
          map.remove();
        } catch (err) {
          console.warn("Leaflet Map cleanup issue:", err);
        }
      };
    } catch (err) {
      console.warn("Leaflet Map init failed:", err);
    }
  }, [libsLoaded]);

  // Dynamic map tile layer swap on theme change
  useEffect(() => {
    if (!mapInstance) return;
    const L = (window as any).L;
    if (!L) return;

    if (tileLayerRef.current) {
      mapInstance.removeLayer(tileLayerRef.current);
    }

    const tileUrl = theme === "light"
      ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

    const tileLayer = L.tileLayer(tileUrl, {
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(mapInstance);

    tileLayerRef.current = tileLayer;
  }, [theme, mapInstance]);

  // Manage Layers, Markers, Clustering, Heatmaps & Routes
  const layerGroupRef = useRef<any>(null);
  const clusterGroupRef = useRef<any>(null);
  const heatmapLayerRef = useRef<any>(null);
  const routeLayersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapInstance) return;

    const L = (window as any).L;
    if (!L) return;

    // Cleanup previous renders
    if (layerGroupRef.current) {
      mapInstance.removeLayer(layerGroupRef.current);
      layerGroupRef.current = null;
    }
    if (clusterGroupRef.current) {
      mapInstance.removeLayer(clusterGroupRef.current);
      clusterGroupRef.current = null;
    }
    if (heatmapLayerRef.current) {
      mapInstance.removeLayer(heatmapLayerRef.current);
      heatmapLayerRef.current = null;
    }
    routeLayersRef.current.forEach((layer) => mapInstance.removeLayer(layer));
    routeLayersRef.current = [];

    if (reports.length === 0) return;

    // HEATMAP VIEW
    if (viewMode === "heatmap") {
      if (L.heatLayer) {
        const heatPoints = reports.map((r) => {
          const { lat, lng } = getCoordinatesForLocation(r.location, r.id);
          const intensity = r.severity === "Critical" ? 1.0 : r.severity === "Medium" ? 0.6 : 0.3;
          return [lat, lng, intensity];
        });

        const heatLayer = L.heatLayer(heatPoints, {
          radius: 35,
          blur: 25,
          maxZoom: 15,
          gradient: { 
            0.4: "rgba(56,189,248,0.5)", 
            0.65: "rgba(168,85,247,0.7)", 
            1.0: "rgba(244,63,94,0.9)" 
          },
        }).addTo(mapInstance);
        heatmapLayerRef.current = heatLayer;
      }
    } 
    // STANDARD PIN VIEW
    else {
      const markers: any[] = [];
      
      reports.forEach((report) => {
        const { lat, lng } = getCoordinatesForLocation(report.location, report.id);

        let pinColor = "#fb923c"; // Orange
        if (report.severity === "Critical") pinColor = "#f43f5e"; // Rose
        else if (report.status === "Resolved") pinColor = "#10b981"; // Emerald

        const isActive = activeReport?.id === report.id;

        // Custom High-Contrast Apple/Vision Pro glassmarker HTML
        const customIcon = L.divIcon({
          className: "custom-leaflet-marker-inner",
          iconSize: isActive ? [36, 36] : [24, 24],
          iconAnchor: isActive ? [18, 18] : [12, 12],
          html: `
            <div class="relative flex items-center justify-center w-full h-full cursor-pointer group">
              ${isActive ? `
                <span class="animate-ping absolute inline-flex h-[200%] w-[200%] rounded-full opacity-35 bg-purple-500"></span>
                <span class="absolute inline-flex h-[130%] w-[130%] rounded-full opacity-40 bg-purple-500/20 border border-purple-500/30 animate-[pulse_1.5s_infinite]"></span>
                <div class="absolute inset-0 rounded-full border border-white/20 bg-gradient-to-tr from-purple-600 via-indigo-600 to-cyan-500 shadow-[0_0_15px_rgba(168,85,247,0.8)] flex items-center justify-center text-white">
                  <span class="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span>
                </div>
              ` : `
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-25" style="background-color: ${pinColor}"></span>
                <div class="relative w-4 h-4 rounded-full border border-black/85 flex items-center justify-center shadow-lg transition-all duration-300 group-hover:scale-125" style="background-color: ${pinColor}">
                  <span class="w-1.5 h-1.5 rounded-full bg-white"></span>
                </div>
              `}
            </div>
          `,
        });

        const marker = L.marker([lat, lng], { icon: customIcon });

        // Event hooks
        marker.on("mouseover", () => {
          setHoveredReport(report);
        });
        marker.on("mouseout", () => {
          setHoveredReport(null);
        });
        marker.on("click", (e: any) => {
          setActiveReport(report);
          setDroneSuccess(false); // Reset simulator state
          L.DomEvent.stopPropagation(e);
          mapInstance.setView([lat, lng], 15, { animate: true, duration: 1.2 });
        });

        markers.push(marker);
      });

      // Handle marker clustering
      if (clusteringEnabled && L.markerClusterGroup) {
        const clusterGroup = L.markerClusterGroup({
          showCoverageOnHover: false,
          spiderfyOnMaxZoom: true,
          iconCreateFunction: (cluster: any) => {
            const count = cluster.getChildCount();
            return L.divIcon({
              html: `
                <div class="relative flex items-center justify-center w-10 h-10 rounded-full bg-[#0a061b]/85 border border-purple-500/30 text-purple-300 font-bold text-xs shadow-[0_0_20px_rgba(168,85,247,0.4)] backdrop-blur-md">
                  <div class="absolute inset-0 rounded-full animate-ping bg-purple-500/10 opacity-50"></div>
                  <span>${count}</span>
                </div>
              `,
              className: "custom-cluster-marker",
              iconSize: [40, 40]
            });
          }
        });

        markers.forEach(m => clusterGroup.addLayer(m));
        mapInstance.addLayer(clusterGroup);
        clusterGroupRef.current = clusterGroup;
      } else {
        const layerGroup = L.layerGroup(markers).addTo(mapInstance);
        layerGroupRef.current = layerGroup;
      }
    }

    // DRAW ANIMATED ROUTING POLYLINE TO THE TARGET
    if (showRoutes && activeReport) {
      const { lat, lng } = getCoordinatesForLocation(activeReport.location, activeReport.id);
      
      // Dispatch Depot (Simulated coordinates slightly offset to generate a path)
      const originLat = lat + 0.007;
      const originLng = lng - 0.007;

      const pathPoints = [
        [originLat, originLng],
        [originLat - 0.001, originLng + 0.002],
        [originLat - 0.003, originLng + 0.001],
        [originLat - 0.004, originLng + 0.004],
        [originLat - 0.005, originLng + 0.005],
        [lat, lng]
      ];

      // Thicker glowing background route path
      const routeBg = L.polyline(pathPoints, {
        color: "#a855f7",
        weight: 6,
        opacity: 0.25,
        lineCap: "round",
        lineJoin: "round"
      }).addTo(mapInstance);

      // Thin dash-flowing foreground line
      const routeFlow = L.polyline(pathPoints, {
        color: "#38bdf8",
        weight: 3,
        opacity: 0.95,
        lineCap: "round",
        lineJoin: "round",
        className: "glowing-route-line-animated"
      }).addTo(mapInstance);

      // Pulsing Marker at simulated depot origin
      const originIcon = L.divIcon({
        html: `
          <div class="relative flex items-center justify-center w-6 h-6 rounded-xl bg-slate-950 border border-cyan-500/40 shadow-[0_0_10px_rgba(56,189,248,0.5)]">
            <span class="animate-ping absolute inset-0 rounded-xl bg-cyan-400 opacity-20"></span>
            <div class="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
          </div>
        `,
        className: "depot-marker",
        iconSize: [24, 24]
      });
      const originMarker = L.marker([originLat, originLng], { icon: originIcon }).addTo(mapInstance);

      routeLayersRef.current = [routeBg, routeFlow, originMarker];
    }
  }, [mapInstance, reports, viewMode, clusteringEnabled, showRoutes, activeReport]);

  // Recenter / Fit map to contain all active report boundaries
  const handleFitBounds = () => {
    if (!mapInstance || reports.length === 0) return;
    const L = (window as any).L;
    if (!L) return;

    const bounds = L.latLngBounds([]);
    reports.forEach((report) => {
      const { lat, lng } = getCoordinatesForLocation(report.location, report.id);
      bounds.extend([lat, lng]);
    });

    mapInstance.fitBounds(bounds, { padding: [50, 50], animate: true, duration: 1.0 });
  };

  // Dispatch mock drone repair support with visual triggers
  const handleSponsorSponsorship = () => {
    if (!activeReport) return;
    if (rewardsContext) {
      rewardsContext.triggerRewardAction(
        "resolve_report", 
        150, 
        `Sponsor Dispatch to ${activeReport.title}`
      );
    }
    
    // Trigger mock drone simulation flow
    setDroneDispatching(true);
    setDispatchProgress(0);
    setDroneSuccess(false);

    const interval = setInterval(() => {
      setDispatchProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setDroneDispatching(false);
          setDroneSuccess(true);
          return 100;
        }
        return p + 10;
      });
    }, 200);
  };

  return (
    <div className="w-full h-full relative min-h-[400px]" style={{ background: "#06040d" }}>
      {/* MAP STAGE CONTAINER */}
      <div ref={containerRef} className="w-full h-full min-h-[400px] bg-[#07050f]" />

      {/* TACTICAL AI RADAR CONTROL PANEL (Top Left Overlay) */}
      <div className="absolute top-4 left-4 z-[999] pointer-events-none flex flex-col gap-2.5 max-w-[280px] sm:max-w-[340px]">
        {/* Radar Monitoring Glass Widget */}
        <div className="pointer-events-auto bg-slate-950/75 border border-white/5 p-4 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-md space-y-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-purple-400 animate-spin" style={{ animationDuration: "6s" }} />
              <span className="text-[10px] font-mono tracking-widest font-black text-purple-300">
                TACTICAL COGNITIVE NET
              </span>
            </div>
            <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              SECURE
            </span>
          </div>

          <div className="relative h-20 bg-black/45 rounded-xl border border-white/5 overflow-hidden flex flex-col justify-between p-3">
            <div className="animate-scanline pointer-events-none" />
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono text-neutral-400">DISPATCH READY:</span>
              <span className="text-[10px] font-mono text-cyan-400 font-bold animate-pulse">SYS_ONLINE</span>
            </div>
            
            <div className="space-y-1">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                <span className="text-[9px] font-mono text-neutral-500">
                  {hoveredReport 
                    ? `TARGET LOCK: #${hoveredReport.id.toUpperCase()}` 
                    : activeReport 
                      ? `ROUTE LOCKED: #${activeReport.id.toUpperCase()}` 
                      : "SCANNING REGIONAL GRID..."}
                </span>
              </div>
              <p className="text-[10px] font-bold text-white truncate">
                {hoveredReport 
                  ? hoveredReport.title 
                  : activeReport 
                    ? activeReport.title 
                    : "No Targets Selected. Standby."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DYNAMIC COMPASS CARD FOR ACTIVE REPORT (Bottom Overlay Slider) */}
      <AnimatePresence>
        {activeReport && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="absolute bottom-16 left-4 right-4 sm:right-auto sm:w-[380px] z-[999] pointer-events-auto"
          >
            <div className="bg-slate-950/90 border border-white/10 rounded-2xl shadow-[0_24px_50px_rgba(0,0,0,0.85)] p-5 space-y-4 backdrop-blur-xl relative overflow-hidden">
              {/* Vision Pro highlight stroke */}
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/45 to-transparent" />

              <div className="flex justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      activeReport.severity === "Critical" ? "bg-rose-500 animate-pulse" : "bg-orange-500 animate-pulse"
                    }`} />
                    <span className="text-[10px] font-mono tracking-wider font-bold text-neutral-500 uppercase">
                      INCIDENT DISPATCH #{activeReport.id.toUpperCase()}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white font-display line-clamp-1">{activeReport.title}</h4>
                </div>
                <button 
                  onClick={() => setActiveReport(null)}
                  className="text-neutral-400 hover:text-white hover:bg-white/[0.05] p-1.5 rounded-lg transition"
                >
                  <RefreshCw className="w-3.5 h-3.5 rotate-45" />
                </button>
              </div>

              {/* Status workflow node bar */}
              <div className="grid grid-cols-4 gap-1 relative pt-2">
                <div className="absolute top-4 left-4 right-4 h-[2px] bg-white/5 z-0" />
                
                {[
                  { label: "Reported", check: true },
                  { label: "AI Triaged", check: true },
                  { label: "En Route", check: showRoutes, active: showRoutes && !droneSuccess },
                  { label: "Resolved", check: activeReport.status === "Resolved" || droneSuccess, active: droneSuccess }
                ].map((step, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-1.5 relative z-10">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center border text-[9px] font-bold ${
                      step.active
                        ? "bg-purple-600 border-purple-400 text-white animate-pulse"
                        : step.check
                        ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                        : "bg-slate-900 border-white/5 text-neutral-600"
                    }`}>
                      {step.check ? <Check className="w-3 h-3" /> : idx + 1}
                    </div>
                    <span className={`text-[8px] font-mono tracking-wide ${
                      step.active ? "text-purple-300 font-bold" : step.check ? "text-neutral-300" : "text-neutral-600"
                    }`}>{step.label}</span>
                  </div>
                ))}
              </div>

              {/* Drone simulator block */}
              {droneDispatching ? (
                <div className="space-y-2 bg-purple-500/5 border border-purple-500/10 rounded-xl p-3">
                  <div className="flex justify-between items-center text-[10px] font-mono text-purple-300">
                    <span className="flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 animate-spin" />
                      DISPATCHING ROBOTIC REPAIR TEAM...
                    </span>
                    <span>{dispatchProgress}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-purple-500 to-cyan-500 h-full transition-all duration-200" style={{ width: `${dispatchProgress}%` }} />
                  </div>
                </div>
              ) : droneSuccess ? (
                <div className="bg-emerald-500/5 border border-emerald-500/15 p-3 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300 font-mono">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Sponsorship locked! Dispatch drone registered and heading to site. (+150 Impact XP)</span>
                </div>
              ) : (
                <div className="flex items-center justify-between text-xs border-t border-white/5 pt-3">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-purple-400 shrink-0" />
                    <span className="text-neutral-400 line-clamp-1 text-[11px]">
                      {cleanAddressForDisplay(activeReport.location)}
                    </span>
                  </div>
                  
                  {activeReport.status !== "Resolved" && (
                    <button
                      onClick={handleSponsorSponsorship}
                      className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-[10px] font-black font-mono uppercase tracking-wider shadow-lg shadow-purple-500/10 cursor-pointer animate-pulse"
                    >
                      <Sparkles className="w-3 h-3 text-cyan-300" />
                      SPONSOR DISPATCH
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GLASSMAP CONTROLS BLOCK (Top Right Floating Stack) */}
      <div className="absolute top-4 right-4 z-[999] flex flex-col gap-2">
        {/* Layout Control Pod */}
        <div className="bg-white/90 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 rounded-2xl p-1 shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md flex flex-col">
          <button
            onClick={() => setViewMode("pins")}
            title="Pin Mapping View"
            className={`p-2.5 rounded-xl transition ${
              viewMode === "pins" 
                ? "bg-purple-600 text-white shadow-md shadow-purple-500/10" 
                : "text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.03]"
            }`}
          >
            <Compass className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setViewMode("heatmap")}
            title="Thermal Heatmap View"
            className={`p-2.5 rounded-xl transition ${
              viewMode === "heatmap" 
                ? "bg-rose-600 text-white shadow-md shadow-rose-500/10" 
                : "text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.03]"
            }`}
          >
            <Flame className="w-4 h-4" />
          </button>
        </div>

        {/* Feature Toggles Pod */}
        <div className="bg-white/90 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 rounded-2xl p-1 shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md flex flex-col">
          <button
            onClick={() => setClusteringEnabled(!clusteringEnabled)}
            title={clusteringEnabled ? "Disable Clustering" : "Enable Clustering"}
            className={`p-2.5 rounded-xl transition ${
              clusteringEnabled 
                ? "bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25" 
                : "text-slate-600 dark:text-neutral-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.03]"
            }`}
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowRoutes(!showRoutes)}
            title={showRoutes ? "Hide Dispatch Routes" : "Draw Dispatch Routes"}
            className={`p-2.5 rounded-xl transition ${
              showRoutes 
                ? "bg-cyan-600/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/25" 
                : "text-slate-600 dark:text-neutral-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.03]"
            }`}
          >
            <Route className="w-4 h-4" />
          </button>
        </div>

        {/* Map Bounds Pod */}
        <div className="bg-white/90 dark:bg-slate-950/75 border border-slate-200 dark:border-white/10 rounded-2xl p-1 shadow-[0_12px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.6)] backdrop-blur-md flex flex-col">
          <button
            onClick={() => mapInstance?.zoomIn()}
            title="Zoom In"
            className="p-2.5 text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.03] rounded-xl transition"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => mapInstance?.zoomOut()}
            title="Zoom Out"
            className="p-2.5 text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.03] rounded-xl transition"
          >
            <ZoomOut className="w-4 h-4" />
          </button>

          <button
            onClick={handleFitBounds}
            title="Refit Screen Viewports"
            className="p-2.5 text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.03] rounded-xl transition"
          >
            <Activity className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* COMPACT MAP FOOTER SUMMARY */}
      <div className="absolute bottom-4 right-4 z-[999] pointer-events-none hidden sm:flex items-center gap-1.5 bg-white/95 dark:bg-slate-950/80 border border-slate-200 dark:border-white/5 px-3 py-1.5 rounded-xl text-[10px] text-slate-500 dark:text-neutral-400 font-mono tracking-wide shadow-md backdrop-blur-md">
        <Activity className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
        <span>REGIONAL SECTOR: <strong className="text-slate-800 dark:text-white">WARD_12</strong></span>
      </div>

      <style>{`
        /* Dynamic flowing high-intensity cyber laser polyline */
        @keyframes routeFlow {
          to {
            stroke-dashoffset: -40;
          }
        }
        .glowing-route-line-animated {
          stroke-dasharray: 10, 10;
          animation: routeFlow 2.5s linear infinite;
        }

        /* Tactical scanner effect overlay rules */
        @keyframes scanline {
          0% { top: 0%; }
          50% { top: 100%; }
          100% { top: 0%; }
        }
        .animate-scanline {
          position: absolute;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.4), transparent);
          animation: scanline 3.5s linear infinite;
        }

        /* Customized popup envelopes for clean styling */
        .custom-leaflet-popup .leaflet-popup-content-wrapper {
          background: transparent !important;
          box-shadow: none !important;
          padding: 0 !important;
          border: none !important;
        }
        .custom-leaflet-popup .leaflet-popup-content {
          margin: 0 !important;
          background: transparent !important;
        }
        .custom-leaflet-popup .leaflet-popup-tip {
          background: #090515 !important;
          border: 1px solid rgba(255, 255, 255, 0.05) !important;
          box-shadow: none !important;
        }
      `}</style>
    </div>
  );
}
