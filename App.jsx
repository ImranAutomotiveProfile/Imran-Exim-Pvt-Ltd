import React, { useState, useEffect, useMemo, useRef, createContext, useContext } from 'react';
import {
  Menu, X, Globe, Ship, Plane, ArrowRight, ChevronRight, ChevronDown,
  ShieldCheck, Handshake, Award, MessageSquare, Clock, Users,
  Search, Filter, Eye, Send, Phone, Mail, MapPin, CheckCircle2,
  AlertCircle, Loader2, ExternalLink, Download, Trash2, Edit3, Plus,
  Settings, Inbox, Package, Lock, LogOut, Upload, RefreshCw, FileText,
  ArrowUpRight, Compass, Layers, Anchor, Truck, Check, Info, Building2
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth, signInAnonymously, signInWithEmailAndPassword, onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore, doc, setDoc, addDoc, updateDoc, deleteDoc,
  onSnapshot, collection, serverTimestamp
} from 'firebase/firestore';

// ---------------------------------------------------------------------------
// 1. FIREBASE INITIALIZATION (STRICT RULES 1, 2 & 3)
// ---------------------------------------------------------------------------
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = 'imran-exim-corporate';

// Public data collections under /artifacts/{appId}/public/data/{collectionName}
const colRef = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);
const docRef = (name, id) => doc(db, 'artifacts', appId, 'public', 'data', name, id);

// ---------------------------------------------------------------------------
// 2. DEFAULT PLACEHOLDER DATA (NO FAKE STATS, NO FAKE OFFICES, CLEARLY MARKED)
// ---------------------------------------------------------------------------
const DEFAULT_CATEGORIES = [
  {
    id: 'onions',
    name: 'Fresh Onions',
    shortDescription: 'Onions supplied for export through IMRAN EXIM’s own business operations, with attention to freshness, grading, hygienic handling, and buyer specifications.',
    detailedDescription: 'IMRAN EXIM offers fresh onions for international buyers. Variety, size, grade, packing format, quantity, crop availability, and shipment schedule are confirmed against each buyer enquiry before order acceptance.',
    moqNote: 'Minimum order quantity and shipment volume are confirmed per enquiry.',
    sourcingNote: 'Handled through IMRAN EXIM’s own business operations; origin, grade, availability, and shipment details are confirmed for each order.',
    imageUrl: '',
    displayOrder: 1,
    accent: '#D6B56D'
  },
  {
    id: 'garlic',
    name: 'Fresh Garlic',
    shortDescription: 'Fresh garlic for wholesale and export enquiries, subject to buyer-agreed grade, size, packing, and availability.',
    detailedDescription: 'Garlic supply for international trade. Product specifications, quality parameters, packing, quantity, origin details, and delivery terms are confirmed before a commercial offer is issued.',
    moqNote: 'Minimum order quantity is confirmed based on product grade and destination.',
    sourcingNote: 'Sourcing and pre-dispatch checks are coordinated against agreed buyer specifications.',
    imageUrl: '',
    displayOrder: 2,
    accent: '#124B83'
  },
  {
    id: 'tomatoes',
    name: 'Fresh Tomatoes',
    shortDescription: 'Fresh tomatoes for trade enquiries, with variety, maturity, packing, and transit requirements agreed with the buyer.',
    detailedDescription: 'Fresh tomato enquiries are assessed according to variety, size, maturity, shelf-life requirements, packaging, destination, and transit conditions. Availability and shipment feasibility are confirmed before order acceptance.',
    moqNote: 'Quantity and packing are confirmed per destination and shipment plan.',
    sourcingNote: 'Product selection and handling requirements are aligned with buyer specifications and the intended transit route.',
    imageUrl: '',
    displayOrder: 3,
    accent: '#D6B56D'
  },
  {
    id: 'peanut-oil',
    name: 'Peanut Oil',
    shortDescription: 'Peanut oil supplied through our sourcing tie-up with Farm Origin, with product details and specifications confirmed per enquiry.',
    detailedDescription: 'Peanut oil is part of IMRAN EXIM’s edible-oil offering. Supply is coordinated through our tie-up with Farm Origin. Packaging, grade, processing details, labelling, quantity, and destination requirements are confirmed with the supplier and buyer before quotation.',
    moqNote: 'Pack size, order quantity, and shipment format are confirmed per enquiry.',
    sourcingNote: 'Supply coordination through Farm Origin; specifications and supporting product documents are shared as applicable to the confirmed product.',
    imageUrl: '',
    displayOrder: 4,
    accent: '#124B83'
  },
  {
    id: 'edible-oils',
    name: 'Other Edible Oils',
    shortDescription: 'A range of edible oils for B2B enquiries, coordinated through our Farm Origin supply relationship.',
    detailedDescription: 'IMRAN EXIM can discuss enquiries for different types of edible oils through its supply tie-up with Farm Origin. Available oil types, grade, packaging, label requirements, origin, documentation, and quantities are subject to supplier confirmation.',
    moqNote: 'Oil type, packaging, and minimum order quantity are confirmed with the supplier.',
    sourcingNote: 'Sourcing relationship with Farm Origin; product availability and specifications are confirmed before any commitment.',
    imageUrl: '',
    displayOrder: 5,
    accent: '#D6B56D'
  }
];

const DEFAULT_SETTINGS = {
  companyName: 'IMRAN EXIM PVT LTD',
  tagline: 'Global Trade, Our Commitment.',
  logoUrl: '', // Paste hosted URL or upload 1000415311.jpg in CMS
  address: '',
  email: '',
  phone: '',
  whatsapp: '',
  businessHours: '',
  mapsEmbedUrl: '',
  linkedinUrl: '',
  instagramUrl: '',
  facebookUrl: '',
  aboutOverview: 'IMRAN EXIM PVT LTD is an India-based import-export business led by CEO Shaik Muhammad Imran, alongside Co-Directors Shaik Mohiddin and Shaik Muhammad Irfan. Our current product focus includes fresh onions, garlic, tomatoes, peanut oil, and other edible oils. We are committed to supplying genuine products with careful attention to quality, hygienic handling, clear specifications, and dependable communication. Onion exports are managed through our own company operations, while our edible-oil supply is coordinated through our tie-up with Farm Origin.',
  aboutPhilosophy: 'Our business is built on a straightforward promise: offer genuine products, communicate honestly, and treat quality and hygiene as priorities at every stage. We aim to build long-term relationships with buyers through transparent specifications, responsible sourcing, and reliable coordination.',
  regionNotes: {
    'Asia-Pacific': 'Illustrative regional market focus — editable in CMS as trade partnerships expand across South, Southeast, and East Asia.',
    'Middle East': 'Illustrative regional market focus — strategic hub potential for re-export, food commodities, and industrial supplies.',
    'Europe': 'Illustrative regional market focus — emphasis on specification alignment, packaging standards, and clear documentation.',
    'Africa': 'Illustrative regional market focus — growing demand corridors for essential commodities, consumer goods, and industrial inputs.',
    'North America': 'Illustrative regional market focus — buyer-mandated sourcing with disciplined quality and logistics coordination.',
    'South America': 'Illustrative regional market focus — agricultural and raw-material trade potential tailored to shipment requirements.'
  }
};

const COUNTRIES = [
  'India', 'United Arab Emirates', 'Saudi Arabia', 'United States', 'United Kingdom',
  'Singapore', 'Germany', 'Netherlands', 'China', 'Japan', 'Australia', 'Canada',
  'Malaysia', 'Indonesia', 'Vietnam', 'Thailand', 'South Africa', 'Kenya', 'Nigeria',
  'Egypt', 'Brazil', 'Qatar', 'Oman', 'Kuwait', 'Bahrain', 'France', 'Italy', 'Spain',
  'Turkey', 'Bangladesh', 'Sri Lanka', 'Other'
];

// ---------------------------------------------------------------------------
// 3. CUSTOM GLOBAL STYLES (FONTS, SCROLLBAR, ANIMATIONS)
// ---------------------------------------------------------------------------
const CustomStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=Montserrat:wght@400;500;600&display=swap');

    :root {
      --bg-primary: #080B10;
      --bg-secondary: #151A22;
      --accent-gold: #D6B56D;
      --accent-blue: #124B83;
      --text-primary: #FFFFFF;
      --text-secondary: #B7BEC8;
    }

    html {
      scroll-behavior: smooth;
      background-color: #080B10;
      color: #FFFFFF;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      background-color: #080B10;
      color: #FFFFFF;
      overflow-x: hidden;
    }

    .font-display { font-family: 'Cinzel', Georgia, serif; }
    .font-nav { font-family: 'Montserrat', sans-serif; }
    .font-body { font-family: 'Inter', sans-serif; }

    /* Custom subtle scrollbar */
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: #080B10; }
    ::-webkit-scrollbar-thumb { background: #1f2733; border-radius: 4px; border: 1px solid rgba(214,181,109,0.2); }
    ::-webkit-scrollbar-thumb:hover { background: #D6B56D; }

    /* Subtle animations respecting reduced motion */
    @keyframes dashFlow {
      to { stroke-dashoffset: -40; }
    }
    @keyframes gentlePulse {
      0%, 100% { transform: scale(1); opacity: 0.9; }
      50% { transform: scale(1.6); opacity: 0.25; }
    }
    @keyframes fadeSlideUp {
      from { opacity: 0; transform: translateY(18px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes subtleFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-6px); }
    }

    .animate-dash { animation: dashFlow 3.5s linear infinite; }
    .animate-node-pulse { animation: gentlePulse 3s ease-in-out infinite; transform-origin: center; }
    .animate-fade-up { animation: fadeSlideUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
    .animate-subtle-float { animation: subtleFloat 6s ease-in-out infinite; }

    @media (prefers-reduced-motion: reduce) {
      .animate-dash, .animate-node-pulse, .animate-fade-up, .animate-subtle-float {
        animation: none !important;
      }
      html { scroll-behavior: auto; }
    }

    /* Hairline grid overlay */
    .editorial-grid {
      background-image:
        linear-gradient(to right, rgba(214, 181, 109, 0.04) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(214, 181, 109, 0.04) 1px, transparent 1px);
      background-size: 64px 64px;
    }
  `}</style>
);

// ---------------------------------------------------------------------------
// 4. OFFICIAL LOGO COMPONENT (WITH HIGH-CRAFT SVG FALLBACK)
// ---------------------------------------------------------------------------
const BrandLogo = ({ logoUrl, compact = false, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [logoUrl]);

  if (logoUrl && !imgError) {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <img
          src={logoUrl}
          alt="IMRAN EXIM PVT LTD Official Logo"
          onError={() => setImgError(true)}
          className={`object-contain ${compact ? 'h-10 sm:h-11 w-auto' : 'h-16 w-auto'}`}
        />
      </div>
    );
  }

  // High-craft faithful vector emblem inspired by 1000415311.jpg
  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      <svg
        viewBox="0 0 120 82"
        className={compact ? 'h-10 sm:h-11 w-auto shrink-0' : 'h-14 w-auto shrink-0'}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="IMRAN EXIM PVT LTD Emblem"
      >
        <defs>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F0D896" />
            <stop offset="50%" stopColor="#D6B56D" />
            <stop offset="100%" stopColor="#9A7B38" />
          </linearGradient>
          <linearGradient id="blueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2673C2" />
            <stop offset="55%" stopColor="#124B83" />
            <stop offset="100%" stopColor="#092647" />
          </linearGradient>
        </defs>
        {/* Globe behind right side of M */}
        <circle cx="68" cy="34" r="24" fill="url(#blueGrad)" stroke="url(#goldGrad)" strokeWidth="1.4" />
        <ellipse cx="68" cy="34" rx="11" ry="24" stroke="#D6B56D" strokeWidth="0.6" strokeOpacity="0.45" />
        <line x1="44" y1="34" x2="92" y2="34" stroke="#D6B56D" strokeWidth="0.6" strokeOpacity="0.45" />
        <path d="M52 22 C60 18, 74 20, 82 28 C78 36, 70 40, 62 35 Z" fill="#D6B56D" fillOpacity="0.7" />
        <circle cx="60" cy="24" r="1.4" fill="#FFF" />
        <circle cx="76" cy="30" r="1.2" fill="#FFF" />
        {/* Stylized 'M' Monogram */}
        <path
          d="M16 60 V22 L42 46 L68 22 V60"
          stroke="url(#goldGrad)"
          strokeWidth="11"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M16 60 V22 L42 46 L68 22 V60"
          stroke="url(#blueGrad)"
          strokeWidth="6.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        {/* Golden Orbital Arc leading to Aircraft */}
        <path
          d="M10 48 C30 28, 72 22, 102 15"
          stroke="url(#goldGrad)"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        {/* Golden Aircraft silhouette */}
        <path
          d="M102 15 L112 9 L114 11 L106 17 L110 21 L108 22 L103 18 L99 20 L100 17 L96 14 L99 13 Z"
          fill="url(#goldGrad)"
        />
        {/* Container ship silhouette */}
        <path d="M74 56 L104 56 L98 63 L74 63 Z" fill="#0B1929" stroke="#D6B56D" strokeWidth="1" />
        <rect x="78" y="51" width="6" height="5" fill="#D6B56D" />
        <rect x="85" y="49" width="6" height="7" fill="#124B83" stroke="#D6B56D" strokeWidth="0.4" />
        <rect x="92" y="51" width="6" height="5" fill="#D6B56D" fillOpacity="0.85" />
        {/* Ocean waves */}
        <path d="M8 67 Q36 58 64 67 T112 65" stroke="url(#blueGrad)" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M12 71 Q40 63 68 71 T108 69" stroke="url(#goldGrad)" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className={`font-display font-bold tracking-[0.12em] text-[#D6B56D] ${compact ? 'text-base sm:text-lg' : 'text-xl'}`}>
            IMRAN
          </span>
          <span className={`font-display font-bold tracking-[0.12em] text-[#2A7AD1] ${compact ? 'text-base sm:text-lg' : 'text-xl'}`}>
            EXIM
          </span>
        </div>
        <div className="mt-1 flex items-center gap-1.5">
          <span className="h-[1px] w-3 bg-[#D6B56D]/60" />
          <span className="font-nav text-[9px] font-semibold tracking-[0.26em] text-white/90 uppercase">
            PVT LTD
          </span>
          <span className="h-[1px] flex-1 bg-[#D6B56D]/60" />
        </div>
        {!compact && (
          <span className="mt-1 font-nav text-[8px] tracking-[0.2em] text-[#B7BEC8] uppercase">
            Exports &amp; Imports
          </span>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 5. TOAST CONTEXT & SCROLL REVEAL HELPER
// ---------------------------------------------------------------------------
const ToastContext = createContext(null);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[92vw] max-w-md pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded border shadow-2xl backdrop-blur-md text-sm animate-fade-up ${
              t.type === 'success'
                ? 'bg-[#151A22]/95 border-[#D6B56D]/60 text-white'
                : t.type === 'error'
                ? 'bg-[#1E1014]/95 border-red-500/60 text-red-100'
                : 'bg-[#151A22]/95 border-[#124B83] text-[#B7BEC8]'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#D6B56D] shrink-0 mt-0.5" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-[#2A7AD1] shrink-0 mt-0.5" />}
            <span className="leading-relaxed">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const useToast = () => useContext(ToastContext);

// Crisp IntersectionObserver scroll reveal
const Reveal = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
};

// Custom editorial artwork for product category cards (zero broken images)
const CategoryArtwork = ({ category }) => {
  const [imgFailed, setImgFailed] = useState(false);
  useEffect(() => setImgFailed(false), [category.imageUrl]);

  if (category.imageUrl && !imgFailed) {
    return (
      <img
        src={category.imageUrl}
        alt={category.name}
        onError={() => setImgFailed(true)}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
    );
  }

  const iconMap = {
    'agricultural-products': <Layers className="w-10 h-10 text-[#D6B56D]" />,
    'food-products': <Package className="w-10 h-10 text-[#D6B56D]" />,
    'industrial-products': <Settings className="w-10 h-10 text-[#D6B56D]" />,
    'raw-materials': <Building2 className="w-10 h-10 text-[#D6B56D]" />,
    'consumer-goods': <Compass className="w-10 h-10 text-[#D6B56D]" />,
    'other-trading-products': <Globe className="w-10 h-10 text-[#D6B56D]" />
  };

  return (
    <div className="relative w-full h-full bg-[#0C121B] overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 editorial-grid opacity-70" />
      <div
        className="absolute -right-12 -top-12 w-44 h-44 rounded-full blur-3xl opacity-20"
        style={{ backgroundColor: category.accent || '#124B83' }}
      />
      <div className="absolute -left-10 -bottom-10 w-36 h-36 rounded-full bg-[#124B83] blur-3xl opacity-20" />
      <div className="relative z-10 flex flex-col items-center gap-3">
        <div className="p-4 rounded-full border border-[#D6B56D]/30 bg-[#080B10]/80 shadow-inner">
          {iconMap[category.id] || <Package className="w-10 h-10 text-[#D6B56D]" />}
        </div>
        <span className="font-nav text-[10px] tracking-[0.24em] text-[#B7BEC8]/70 uppercase">
          Trading Category
        </span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 6. INTERACTIVE GLOBAL TRADE NETWORK MAP (SVG + ANIMATED ARCS)
// ---------------------------------------------------------------------------
const REGIONS = [
  { id: 'North America', x: 185, y: 155, labelX: 185, labelY: 132 },
  { id: 'South America', x: 265, y: 295, labelX: 265, labelY: 320 },
  { id: 'Europe', x: 485, y: 130, labelX: 485, labelY: 108 },
  { id: 'Middle East', x: 585, y: 195, labelX: 585, labelY: 173 },
  { id: 'Africa', x: 495, y: 265, labelX: 495, labelY: 290 },
  { id: 'Asia-Pacific', x: 745, y: 205, labelX: 745, labelY: 182 }
];

const TRADE_ARCS = [
  'M 585 195 Q 535 120 485 130',
  'M 585 195 Q 665 130 745 205',
  'M 485 130 Q 335 70 185 155',
  'M 585 195 Q 540 245 495 265',
  'M 495 265 Q 380 315 265 295',
  'M 745 205 Q 480 40 185 155'
];

const GlobalNetworkMap = ({ regionNotes, selectedRegion, onSelectRegion }) => {
  const activeRegion = selectedRegion || 'Asia-Pacific';

  return (
    <div className="w-full">
      <div className="relative w-full rounded-lg border border-[#D6B56D]/20 bg-[#0C1118] overflow-hidden p-4 sm:p-6">
        <div className="absolute inset-0 editorial-grid opacity-50 pointer-events-none" />
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 relative z-10">
          <div className="flex items-center gap-2 text-xs font-nav tracking-[0.18em] text-[#D6B56D] uppercase">
            <span className="w-2 h-2 rounded-full bg-[#D6B56D]" />
            Illustrative Global Trade Regions
          </div>
          <span className="text-[11px] text-[#B7BEC8]/70 italic">
            Click a region marker to view editable briefing
          </span>
        </div>

        <div className="relative w-full aspect-[16/9] min-h-[260px]">
          <svg viewBox="0 0 960 440" className="w-full h-full" role="img" aria-label="Interactive global trade network map">
            {/* Subtle Continent Silhouettes */}
            <g fill="#124B83" fillOpacity="0.24" stroke="#124B83" strokeOpacity="0.55" strokeWidth="1">
              {/* North America */}
              <path d="M90,95 L145,75 L235,85 L275,135 L255,180 L210,205 L185,235 L155,215 L125,180 L85,135 Z" />
              {/* South America */}
              <path d="M215,245 L275,240 L315,285 L295,355 L265,395 L235,365 L220,305 Z" />
              {/* Europe */}
              <path d="M430,85 L520,75 L555,110 L540,145 L475,155 L425,135 Z" />
              {/* Africa */}
              <path d="M435,170 L535,165 L565,215 L540,295 L495,345 L455,305 L430,235 Z" />
              {/* Middle East */}
              <path d="M545,155 L615,150 L645,195 L605,225 L555,210 Z" />
              {/* Asia-Pacific */}
              <path d="M595,85 L735,75 L825,115 L835,175 L785,235 L715,245 L665,205 L615,155 Z" />
              {/* Australia */}
              <path d="M745,285 L835,280 L855,335 L805,365 L750,340 Z" />
            </g>

            {/* Animated Golden Connection Arcs */}
            <g fill="none">
              {TRADE_ARCS.map((d, idx) => (
                <path
                  key={idx}
                  d={d}
                  stroke="#D6B56D"
                  strokeOpacity="0.45"
                  strokeWidth="1.4"
                  strokeDasharray="6 6"
                  className="animate-dash"
                />
              ))}
            </g>

            {/* Regional Markers */}
            {REGIONS.map((region) => {
              const isSelected = activeRegion === region.id;
              return (
                <g
                  key={region.id}
                  onClick={() => onSelectRegion(region.id)}
                  className="cursor-pointer group"
                >
                  <circle
                    cx={region.x}
                    cy={region.y}
                    r={isSelected ? 16 : 11}
                    fill="#D6B56D"
                    fillOpacity="0.18"
                    className="animate-node-pulse"
                  />
                  <circle
                    cx={region.x}
                    cy={region.y}
                    r={isSelected ? 6 : 4.5}
                    fill={isSelected ? '#D6B56D' : '#124B83'}
                    stroke="#D6B56D"
                    strokeWidth="2"
                  />
                  <text
                    x={region.labelX}
                    y={region.labelY}
                    textAnchor="middle"
                    className={`font-nav text-[11px] tracking-[0.1em] uppercase transition-colors ${
                      isSelected ? 'fill-[#D6B56D] font-semibold' : 'fill-[#B7BEC8] group-hover:fill-white'
                    }`}
                  >
                    {region.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Region Filter Tabs & Active Briefing */}
        <div className="mt-5 pt-5 border-t border-white/10 relative z-10">
          <div className="flex flex-wrap gap-2 mb-4">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                onClick={() => onSelectRegion(r.id)}
                className={`px-3 py-1.5 rounded text-xs font-nav tracking-wider uppercase transition-all border ${
                  activeRegion === r.id
                    ? 'bg-[#D6B56D] text-[#080B10] border-[#D6B56D] font-semibold'
                    : 'bg-[#151A22] text-[#B7BEC8] border-white/10 hover:border-[#D6B56D]/50 hover:text-white'
                }`}
              >
                {r.id}
              </button>
            ))}
          </div>
          <div className="p-4 rounded bg-[#151A22] border border-[#D6B56D]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="font-display text-lg text-white">{activeRegion}</p>
              <p className="text-sm text-[#B7BEC8] mt-1 leading-relaxed">
                {(regionNotes && regionNotes[activeRegion]) ||
                  'Illustrative global trade region — update notes via CMS as IMRAN EXIM PVT LTD expands.'}
              </p>
            </div>
            <span className="shrink-0 text-[10px] font-nav tracking-[0.2em] uppercase px-2.5 py-1 rounded border border-[#124B83] text-[#B7BEC8] bg-[#080B10]/60">
              Editable Region
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 7. HEADER / NAVIGATION
// ---------------------------------------------------------------------------
const NAV_LINKS = [
  { label: 'Home', path: '#/' },
  { label: 'About Us', path: '#/about' },
  { label: 'Products', path: '#/products' },
  { label: 'Export', path: '#/export' },
  { label: 'Import', path: '#/import' },
  { label: 'Global Network', path: '#/global-network' },
  { label: 'Contact Us', path: '#/contact' }
];

const Header = ({ currentRoute, navigate, logoUrl }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLink = (path) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#080B10]/95 backdrop-blur-md border-b border-[#D6B56D]/20 py-3'
          : 'bg-[#080B10]/80 backdrop-blur-sm border-b border-white/5 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <button
          onClick={() => handleLink('#/')}
          className="focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B56D] rounded p-1"
          aria-label="IMRAN EXIM PVT LTD Home"
        >
          <BrandLogo logoUrl={logoUrl} compact />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {NAV_LINKS.map((link) => {
            const active = currentRoute === link.path || (link.path === '#/' && currentRoute === '');
            return (
              <button
                key={link.path}
                onClick={() => handleLink(link.path)}
                className={`font-nav text-xs tracking-[0.12em] uppercase transition-colors relative py-1 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B56D] ${
                  active ? 'text-[#D6B56D]' : 'text-[#B7BEC8] hover:text-white'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#D6B56D]" />
                )}
              </button>
            );
          })}
          <button
            onClick={() => handleLink('#/contact')}
            className="ml-2 font-nav text-xs font-semibold tracking-[0.12em] uppercase px-5 py-2.5 rounded border border-[#D6B56D] bg-[#D6B56D]/10 text-[#D6B56D] hover:bg-[#D6B56D] hover:text-[#080B10] transition-all focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B56D]"
          >
            Request a Quote
          </button>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          className="lg:hidden p-2 rounded border border-white/10 text-white hover:border-[#D6B56D]/50 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D6B56D]"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 bg-[#080B10]/98 border-b border-[#D6B56D]/20 ${
          mobileOpen ? 'max-h-[520px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 py-5 flex flex-col gap-2">
          {NAV_LINKS.map((link) => {
            const active = currentRoute === link.path;
            return (
              <button
                key={link.path}
                onClick={() => handleLink(link.path)}
                className={`text-left px-4 py-3 rounded font-nav text-xs tracking-[0.15em] uppercase transition-colors ${
                  active
                    ? 'bg-[#D6B56D]/15 text-[#D6B56D] border border-[#D6B56D]/30'
                    : 'text-[#B7BEC8] hover:text-white hover:bg-[#151A22]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
          <button
            onClick={() => handleLink('#/contact')}
            className="mt-3 px-4 py-3 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold tracking-[0.15em] uppercase"
          >
            Request a Quote
          </button>
        </div>
      </div>
    </header>
  );
};

// ---------------------------------------------------------------------------
// 8. BUSINESS ENQUIRY FORM (WIRED TO FIREBASE FIRESTORE)
// ---------------------------------------------------------------------------
const EnquiryForm = ({ categories, preselectedProduct = '', user }) => {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    mobile: '',
    country: 'India',
    enquiryType: 'Export',
    productInterestedIn: preselectedProduct || (categories[0]?.name || 'Other / Custom Sourcing'),
    estimatedQuantity: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [successRef, setSuccessRef] = useState(null);

  useEffect(() => {
    if (preselectedProduct) {
      setForm((prev) => ({ ...prev, productInterestedIn: preselectedProduct }));
    }
  }, [preselectedProduct]);

  const validate = () => {
    const errs = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) errs.fullName = 'Please enter your full name.';
    if (!form.companyName.trim()) errs.companyName = 'Please enter your company name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Please enter a valid business email address.';
    if (!/^[+\d\s\-()]{7,20}$/.test(form.mobile.trim())) errs.mobile = 'Please enter a valid contact number.';
    if (!form.country.trim()) errs.country = 'Please select your country.';
    if (!form.message.trim() || form.message.trim().length < 10) errs.message = 'Please provide at least 10 characters of enquiry details.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;
    if (!user) {
      setSubmitError('Connection is initializing. Please wait a moment and try submitting again.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        fullName: form.fullName.trim(),
        companyName: form.companyName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        country: form.country,
        enquiryType: form.enquiryType,
        productInterestedIn: form.productInterestedIn,
        estimatedQuantity: form.estimatedQuantity.trim() || 'Not specified',
        message: form.message.trim(),
        status: 'New',
        createdAt: serverTimestamp(),
        createdAtIso: new Date().toISOString()
      };
      const docSnap = await addDoc(colRef('enquiries'), payload);
      setSuccessRef(docSnap.id);
      showToast('Business enquiry submitted successfully.', 'success');
      setForm({
        fullName: '',
        companyName: '',
        email: '',
        mobile: '',
        country: 'India',
        enquiryType: 'Export',
        productInterestedIn: categories[0]?.name || 'Other / Custom Sourcing',
        estimatedQuantity: '',
        message: ''
      });
    } catch (err) {
      console.error('Firestore enquiry submit error:', err);
      setSubmitError('Unable to submit enquiry right now. Please check your connection and try again.');
      showToast('Submission failed. Your details have been preserved.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (successRef) {
    return (
      <div className="p-8 rounded-lg bg-[#151A22] border border-[#D6B56D]/40 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#D6B56D]/15 border border-[#D6B56D]/40 flex items-center justify-center mb-5">
          <CheckCircle2 className="w-7 h-7 text-[#D6B56D]" />
        </div>
        <h3 className="font-display text-2xl text-white">Enquiry Received</h3>
        <p className="text-sm text-[#B7BEC8] mt-3 max-w-md mx-auto leading-relaxed">
          Thank you for contacting IMRAN EXIM PVT LTD. Your enquiry has been recorded in our system.
        </p>
        <div className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded bg-[#080B10] border border-white/10 text-xs font-mono text-[#D6B56D]">
          Reference ID: {successRef}
        </div>
        <div className="mt-6">
          <button
            onClick={() => setSuccessRef(null)}
            className="px-6 py-2.5 rounded border border-[#D6B56D] text-[#D6B56D] font-nav text-xs tracking-[0.14em] uppercase hover:bg-[#D6B56D] hover:text-[#080B10] transition-all"
          >
            Submit Another Enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {submitError && (
        <div className="p-4 rounded bg-red-950/50 border border-red-500/40 text-red-200 text-sm flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Full Name *
          </label>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            placeholder="Your full name"
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm placeholder:text-[#B7BEC8]/40 focus:outline-none focus:border-[#D6B56D]"
          />
          {errors.fullName && <p className="text-xs text-red-400 mt-1.5">{errors.fullName}</p>}
        </div>

        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Company Name *
          </label>
          <input
            type="text"
            value={form.companyName}
            onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            placeholder="Registered business name"
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm placeholder:text-[#B7BEC8]/40 focus:outline-none focus:border-[#D6B56D]"
          />
          {errors.companyName && <p className="text-xs text-red-400 mt-1.5">{errors.companyName}</p>}
        </div>

        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Email Address *
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm placeholder:text-[#B7BEC8]/40 focus:outline-none focus:border-[#D6B56D]"
          />
          {errors.email && <p className="text-xs text-red-400 mt-1.5">{errors.email}</p>}
        </div>

        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Mobile Number *
          </label>
          <input
            type="tel"
            value={form.mobile}
            onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            placeholder="+91 XXXXX XXXXX"
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm placeholder:text-[#B7BEC8]/40 focus:outline-none focus:border-[#D6B56D]"
          />
          {errors.mobile && <p className="text-xs text-red-400 mt-1.5">{errors.mobile}</p>}
        </div>

        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Country *
          </label>
          <select
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#D6B56D]"
          >
            {COUNTRIES.map((c) => (
              <option key={c} value={c} className="bg-[#080B10]">{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Enquiry Type *
          </label>
          <select
            value={form.enquiryType}
            onChange={(e) => setForm({ ...form, enquiryType: e.target.value })}
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#D6B56D]"
          >
            <option value="Export" className="bg-[#080B10]">Export</option>
            <option value="Import" className="bg-[#080B10]">Import</option>
            <option value="General" className="bg-[#080B10]">General</option>
          </select>
        </div>

        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Product Interested In
          </label>
          <select
            value={form.productInterestedIn}
            onChange={(e) => setForm({ ...form, productInterestedIn: e.target.value })}
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm focus:outline-none focus:border-[#D6B56D]"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name} className="bg-[#080B10]">{cat.name}</option>
            ))}
            <option value="Other / Custom Sourcing" className="bg-[#080B10]">Other / Custom Sourcing</option>
          </select>
        </div>

        <div>
          <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
            Estimated Quantity
          </label>
          <input
            type="text"
            value={form.estimatedQuantity}
            onChange={(e) => setForm({ ...form, estimatedQuantity: e.target.value })}
            placeholder="e.g., 1 x 20ft container / 10 MT"
            className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm placeholder:text-[#B7BEC8]/40 focus:outline-none focus:border-[#D6B56D]"
          />
        </div>
      </div>

      <div>
        <label className="block font-nav text-[11px] tracking-[0.15em] uppercase text-[#B7BEC8] mb-2">
          Message *
        </label>
        <textarea
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Describe product specifications, destination port, target timeline, or sourcing requirements..."
          className="w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white text-sm placeholder:text-[#B7BEC8]/40 focus:outline-none focus:border-[#D6B56D] resize-y"
        />
        {errors.message && <p className="text-xs text-red-400 mt-1.5">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold tracking-[0.15em] uppercase hover:bg-[#e2c683] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
      </button>
    </form>
  );
};

// ---------------------------------------------------------------------------
// 9. MODALS: PRODUCT DETAIL & LEGAL
// ---------------------------------------------------------------------------
const ProductDetailModal = ({ category, onClose, onEnquire }) => {
  if (!category) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-lg bg-[#151A22] border border-[#D6B56D]/30 overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
        <div className="relative h-48 sm:h-56 shrink-0">
          <CategoryArtwork category={category} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151A22] via-transparent to-transparent" />
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 p-2 rounded-full bg-[#080B10]/80 border border-white/15 text-white hover:border-[#D6B56D] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 sm:p-8 overflow-y-auto">
          <span className="inline-block font-nav text-[10px] tracking-[0.22em] uppercase text-[#D6B56D] mb-2">
            Product Information
          </span>
          <h3 className="font-display text-2xl sm:text-3xl text-white">{category.name}</h3>
          <p className="text-sm text-[#B7BEC8] mt-4 leading-relaxed">
            {category.detailedDescription || category.shortDescription}
          </p>
          <div className="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
            <div className="p-3.5 rounded bg-[#080B10] border border-white/10">
              <p className="font-nav text-[10px] tracking-[0.18em] uppercase text-[#D6B56D]">MOQ &amp; Packaging</p>
              <p className="text-xs text-[#B7BEC8] mt-1.5 leading-relaxed">{category.moqNote || 'Confirmed per buyer enquiry.'}</p>
            </div>
            <div className="p-3.5 rounded bg-[#080B10] border border-white/10">
              <p className="font-nav text-[10px] tracking-[0.18em] uppercase text-[#D6B56D]">Sourcing Approach</p>
              <p className="text-xs text-[#B7BEC8] mt-1.5 leading-relaxed">{category.sourcingNote || 'Coordinated with verified suppliers.'}</p>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => onEnquire(category.name)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#e2c683] transition-colors"
            >
              Request Enquiry <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 rounded border border-white/15 text-[#B7BEC8] font-nav text-xs tracking-[0.14em] uppercase hover:text-white hover:border-white/30 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const LegalModal = ({ type, onClose }) => {
  if (!type) return null;
  const isPrivacy = type === 'privacy';
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-lg bg-[#151A22] border border-[#D6B56D]/30 shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <h3 className="font-display text-xl text-white">
            {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
          </h3>
          <button onClick={onClose} className="p-1.5 rounded text-[#B7BEC8] hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto text-sm text-[#B7BEC8] space-y-4 leading-relaxed">
          <p className="text-xs italic text-[#D6B56D] border border-[#D6B56D]/25 bg-[#D6B56D]/5 rounded p-3">
            Placeholder Legal Draft — Review and finalize with legal counsel before commercial publication.
          </p>
          {isPrivacy ? (
            <>
              <p>IMRAN EXIM PVT LTD respects the privacy of visitors and business partners who interact with this website.</p>
              <p><strong className="text-white">Information Collected:</strong> When submitting a business enquiry, we collect your name, company name, email, phone number, country, enquiry type, product interest, estimated quantity, and message.</p>
              <p><strong className="text-white">Purpose of Use:</strong> Submitted details are used strictly to respond to your B2B enquiry, coordinate sourcing discussions, and maintain business communication.</p>
              <p><strong className="text-white">Data Security:</strong> We do not sell or rent submitted contact information to third parties.</p>
            </>
          ) : (
            <>
              <p>This website is provided for corporate informational and business enquiry purposes for IMRAN EXIM PVT LTD.</p>
              <p><strong className="text-white">Product Information:</strong> Product descriptions are indicative. Grade, origin, specifications, packing, availability, pricing, documentation, and destination requirements must be confirmed in a written quotation or contract.</p>
              <p><strong className="text-white">Quotations &amp; Contracts:</strong> All commercial terms, Incoterms, regulatory compliance, pricing, and delivery schedules are confirmed exclusively through written proforma invoices and formal agreements.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 10. PAGES: HOME, ABOUT, PRODUCTS, EXPORT, IMPORT, GLOBAL NETWORK, CONTACT, 404
// ---------------------------------------------------------------------------
const WHY_CHOOSE = [
  { icon: Globe, title: 'Global Business Network', desc: 'Focused on bridging buyers and suppliers across international trading corridors with responsive coordination.' },
  { icon: Handshake, title: 'Reliable Trade Partnerships', desc: 'Built around clear expectations, accountable communication, and mutually beneficial commercial agreements.' },
  { icon: ShieldCheck, title: 'Quality-Focused Approach', desc: 'Structured supplier vetting and product specification alignment prior to shipment dispatch.' },
  { icon: MessageSquare, title: 'Transparent Communication', desc: 'Honest status updates, clear documentation checkpoints, and straightforward commercial terms.' },
  { icon: Clock, title: 'Efficient Coordination', desc: 'Streamlined workflows connecting sourcing, packaging, documentation, and freight schedules.' },
  { icon: Users, title: 'Customer-First Commitment', desc: 'Every enquiry is treated with dedicated attention tailored to the buyer’s market and volume goals.' }
];

const EXPORT_STEPS = [
  { num: '01', title: 'International Buyer Connections', desc: 'Identifying and aligning with verified overseas buyers, importers, and distribution partners.' },
  { num: '02', title: 'Product Sourcing', desc: 'Evaluating reliable suppliers to match agreed product specifications, quality, and volume targets.' },
  { num: '03', title: 'Export Documentation Coordination', desc: 'Coordinating standard commercial invoices, packing lists, and shipment-specific export paperwork.' },
  { num: '04', title: 'Packaging & Logistics Coordination', desc: 'Aligning export-grade packaging, palletization, and inland-to-port freight movement.' },
  { num: '05', title: 'Shipment Tracking & Communication', desc: 'Maintaining clear milestone updates from loading through vessel/air departure and arrival.' },
  { num: '06', title: 'Quality & Supplier Coordination', desc: 'Monitoring pre-dispatch readiness and specification adherence with supplying partners.' }
];

const IMPORT_STEPS = [
  { num: '01', title: 'Global Supplier Sourcing', desc: 'Locating dependable international manufacturers and exporters aligned with buyer requirements.' },
  { num: '02', title: 'Product Procurement', desc: 'Structuring procurement terms, quantity schedules, and commercial confirmation workflows.' },
  { num: '03', title: 'Supplier Communication', desc: 'Managing clear bilateral dialogue on production timelines, samples, and technical queries.' },
  { num: '04', title: 'Import Documentation Coordination', desc: 'Coordinating required shipping records and bill-of-lading details for smooth clearance handoff.' },
  { num: '05', title: 'Logistics Coordination', desc: 'Aligning ocean or air freight scheduling with customs-ready dispatch plans.' },
  { num: '06', title: 'Delivery Coordination', desc: 'Tracking arrival milestones through to final port or warehouse delivery handoff.' }
];

const HomePage = ({ navigate, categories, settings, onOpenProduct, onEnquireProduct }) => {
  const [selectedRegion, setSelectedRegion] = useState('Asia-Pacific');

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center pt-28 pb-16 overflow-hidden bg-[#080B10]">
        <div className="absolute inset-0 editorial-grid opacity-60" />
        {/* Subtle atmospheric blue/gold editorial highlights */}
        <div className="absolute top-1/4 -right-32 w-[520px] h-[520px] rounded-full bg-[#124B83]/25 blur-[130px] pointer-events-none" />
        <div className="absolute -bottom-24 left-1/4 w-[420px] h-[420px] rounded-full bg-[#D6B56D]/10 blur-[120px] pointer-events-none" />

        {/* Subtle vector logistics backdrop */}
        <svg
          viewBox="0 0 1200 600"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
          aria-hidden="true"
        >
          <path d="M-40 420 Q 320 260 680 340 T 1260 220" stroke="#D6B56D" strokeWidth="1" fill="none" strokeDasharray="6 10" className="animate-dash" />
          <path d="M120 520 Q 480 180 980 160" stroke="#124B83" strokeWidth="1.5" fill="none" />
          <circle cx="980" cy="160" r="4" fill="#D6B56D" />
          <circle cx="680" cy="340" r="3" fill="#D6B56D" />
          <path d="M840 470 L1080 470 L1045 505 L840 505 Z" fill="#124B83" fillOpacity="0.4" />
          <rect x="870" y="445" width="38" height="25" fill="#D6B56D" fillOpacity="0.25" />
          <rect x="915" y="432" width="38" height="38" fill="#124B83" fillOpacity="0.45" />
          <rect x="960" y="445" width="38" height="25" fill="#D6B56D" fillOpacity="0.25" />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-3xl animate-fade-up">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#D6B56D]/30 bg-[#151A22]/80 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D6B56D]" />
              <span className="font-nav text-[10px] tracking-[0.22em] uppercase text-[#D6B56D]">
                IMRAN EXIM PVT LTD — {settings.tagline}
              </span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-[1.12] tracking-wide">
              Connecting Businesses.{' '}
              <span className="text-[#D6B56D]">Expanding Global Trade.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#B7BEC8] leading-relaxed max-w-2xl font-light">
              We bring buyers closer to quality-focused agricultural products and edible oils — including fresh onions, garlic, tomatoes, peanut oil, and other oils — with genuine supply, hygienic handling, and transparent trade coordination at the heart of our work.
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <button
                onClick={() => navigate('#/products')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#e2c683] transition-all"
              >
                Explore Our Products <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('#/contact')}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded border border-[#D6B56D]/60 text-white font-nav text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#D6B56D]/10 hover:border-[#D6B56D] transition-all"
              >
                Contact Our Team
              </button>
            </div>
          </div>

          {/* Understated positioning strip (NO fake stats) */}
          <div className="mt-16 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6">
            {['Global Sourcing', 'Export Coordination', 'Import Procurement', 'Logistics Oversight'].map((item, i) => (
              <div key={item} className="flex items-center gap-3">
                <span className="font-nav text-[11px] text-[#D6B56D]">0{i + 1}</span>
                <span className="font-nav text-xs tracking-[0.12em] uppercase text-[#B7BEC8]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. ABOUT PREVIEW */}
      <section className="py-24 bg-[#151A22] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">About Our Corporation</span>
              <h2 className="font-display text-3xl sm:text-4xl text-white mt-3 leading-tight">
                Your Trusted Partner in Global Trade
              </h2>
              <p className="text-[#B7BEC8] mt-5 leading-relaxed">
                Led by Shaik Muhammad Imran with Co-Directors Shaik Mohiddin and Shaik Muhammad Irfan, IMRAN EXIM focuses on exporting fresh produce and supplying edible oils with a strong commitment to genuine products, hygiene, and buyer confidence.
              </p>
              <button
                onClick={() => navigate('#/about')}
                className="mt-7 inline-flex items-center gap-2 font-nav text-xs font-semibold tracking-[0.14em] uppercase text-[#D6B56D] hover:text-white transition-colors"
              >
                Read More About Us <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
              {['Company Overview', 'Business Philosophy', 'Quality Commitment', 'Transparent Practices', 'Long-Term Partnerships', 'Customer-Focused Operations'].map((pillar) => (
                <div key={pillar} className="p-4 rounded bg-[#080B10] border border-white/10 hover:border-[#D6B56D]/40 transition-colors">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#D6B56D] mb-2.5" />
                  <p className="font-nav text-xs tracking-[0.1em] uppercase text-white">{pillar}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. PRODUCTS SHOWCASE */}
      <section className="py-24 bg-[#080B10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Trading Catalogue</span>
              <h2 className="font-display text-3xl sm:text-4xl text-white mt-3">Product Categories</h2>
              <p className="text-xs text-[#B7BEC8]/80 italic mt-2">
                Our current trading focus: fresh produce and edible oils
              </p>
            </div>
            <button
              onClick={() => navigate('#/products')}
              className="inline-flex items-center gap-2 font-nav text-xs tracking-[0.14em] uppercase text-[#D6B56D] hover:text-white transition-colors"
            >
              View Full Catalogue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.slice(0, 6).map((cat, idx) => (
              <Reveal key={cat.id} delay={idx * 60}>
                <div className="group h-full flex flex-col rounded-lg bg-[#151A22] border border-white/10 hover:border-[#D6B56D]/45 transition-all overflow-hidden">
                  <div className="h-44 overflow-hidden">
                    <CategoryArtwork category={cat} />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-display text-xl text-white">{cat.name}</h3>
                    <p className="text-sm text-[#B7BEC8] mt-2.5 leading-relaxed flex-1">{cat.shortDescription}</p>
                    <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-3">
                      <button
                        onClick={() => onOpenProduct(cat)}
                        className="text-xs font-nav tracking-[0.1em] uppercase text-white hover:text-[#D6B56D] transition-colors"
                      >
                        View Details
                      </button>
                      <span className="text-white/20">|</span>
                      <button
                        onClick={() => onEnquireProduct(cat.name)}
                        className="text-xs font-nav tracking-[0.1em] uppercase text-[#D6B56D] hover:text-white transition-colors"
                      >
                        Request Enquiry
                      </button>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. DUAL EXPORT & IMPORT OVERVIEW */}
      <section className="py-24 bg-[#151A22] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
          <Reveal>
            <div className="h-full p-8 sm:p-10 rounded-lg bg-[#080B10] border border-[#D6B56D]/25 flex flex-col">
              <Plane className="w-8 h-8 text-[#D6B56D] mb-5" />
              <h3 className="font-display text-2xl sm:text-3xl text-white">Export Services</h3>
              <p className="text-sm text-[#B7BEC8] mt-3 leading-relaxed flex-1">
                Structured coordination covering international buyer connections, product sourcing, export documentation, packaging, logistics, and milestone communication.
              </p>
              <button
                onClick={() => navigate('#/export')}
                className="mt-6 inline-flex items-center gap-2 font-nav text-xs font-semibold tracking-[0.14em] uppercase text-[#D6B56D] hover:text-white"
              >
                Explore Export Workflow <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="h-full p-8 sm:p-10 rounded-lg bg-[#080B10] border border-[#124B83]/60 flex flex-col">
              <Ship className="w-8 h-8 text-[#2A7AD1] mb-5" />
              <h3 className="font-display text-2xl sm:text-3xl text-white">Import Services</h3>
              <p className="text-sm text-[#B7BEC8] mt-3 leading-relaxed flex-1">
                Disciplined global supplier sourcing, procurement alignment, bilateral communication, import documentation coordination, and delivery handoff oversight.
              </p>
              <button
                onClick={() => navigate('#/import')}
                className="mt-6 inline-flex items-center gap-2 font-nav text-xs font-semibold tracking-[0.14em] uppercase text-[#D6B56D] hover:text-white"
              >
                Explore Import Workflow <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. WHY CHOOSE US (6 CARDS) */}
      <section className="py-24 bg-[#080B10]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Our Advantage</span>
            <h2 className="font-display text-3xl sm:text-4xl text-white mt-3">Why Choose Us?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={idx * 50}>
                  <div className="h-full p-7 rounded-lg bg-[#151A22] border border-white/10 hover:border-[#D6B56D]/45 transition-all group">
                    <div className="w-11 h-11 rounded bg-[#080B10] border border-[#D6B56D]/30 flex items-center justify-center mb-5 group-hover:bg-[#D6B56D]/10 transition-colors">
                      <Icon className="w-5 h-5 text-[#D6B56D]" />
                    </div>
                    <h3 className="font-display text-lg text-white">{item.title}</h3>
                    <p className="text-sm text-[#B7BEC8] mt-2.5 leading-relaxed">{item.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. GLOBAL TRADE NETWORK */}
      <section className="py-24 bg-[#151A22] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Global Trade Network</span>
              <h2 className="font-display text-3xl sm:text-4xl text-white mt-3">Building Connections Across Borders.</h2>
            </div>
            <button
              onClick={() => navigate('#/global-network')}
              className="inline-flex items-center gap-2 font-nav text-xs tracking-[0.14em] uppercase text-[#D6B56D] hover:text-white"
            >
              Open Full Map View <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <GlobalNetworkMap
            regionNotes={settings.regionNotes}
            selectedRegion={selectedRegion}
            onSelectRegion={setSelectedRegion}
          />
        </div>
      </section>

      {/* 7. QUICK CTA STRIP */}
      <section className="py-20 bg-[#080B10]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl text-white">Ready to Discuss Your Trade Requirements?</h2>
          <p className="text-[#B7BEC8] mt-4 max-w-xl mx-auto">
            Share your sourcing or export mandate with our team for a prompt, structured response.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('#/contact')}
              className="px-8 py-3.5 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#e2c683] transition-colors"
            >
              Request a Quote
            </button>
            <button
              onClick={() => navigate('#/contact')}
              className="px-8 py-3.5 rounded border border-white/20 text-white font-nav text-xs tracking-[0.14em] uppercase hover:border-[#D6B56D] hover:text-[#D6B56D] transition-colors"
            >
              Contact Our Team
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

const AboutPage = ({ settings }) => (
  <div className="pt-32 pb-24 bg-[#080B10]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl">
        <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">About IMRAN EXIM</span>
        <h1 className="font-display text-4xl sm:text-5xl text-white mt-3">Genuine Products. Responsible Trade. Global Ambition.</h1>
        <p className="text-base text-[#B7BEC8] mt-5 leading-relaxed">{settings.aboutOverview}</p>
      </div>

      <div className="mt-14 grid md:grid-cols-2 gap-6">
        <div className="p-8 rounded-lg bg-[#151A22] border border-white/10">
          <span className="font-nav text-[10px] tracking-[0.2em] uppercase text-[#D6B56D]">Our Purpose</span>
          <h2 className="font-display text-2xl text-white mt-3">Quality you can trade with confidence.</h2>
          <p className="text-sm text-[#B7BEC8] mt-4 leading-relaxed">{settings.aboutPhilosophy}</p>
        </div>
        <div className="p-8 rounded-lg bg-[#151A22] border border-white/10">
          <span className="font-nav text-[10px] tracking-[0.2em] uppercase text-[#D6B56D]">Our Current Focus</span>
          <h2 className="font-display text-2xl text-white mt-3">Fresh produce &amp; edible oils</h2>
          <p className="text-sm text-[#B7BEC8] mt-4 leading-relaxed">
            Our current product range includes fresh onions, garlic, tomatoes, peanut oil, and other edible oils. Onion exports are handled through our own company operations. Edible-oil supply is coordinated through our tie-up with Farm Origin, with product specifications and availability confirmed for each enquiry.
          </p>
        </div>
      </div>

      <div className="mt-20">
        <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Leadership</span>
        <h2 className="font-display text-3xl sm:text-4xl text-white mt-3">The people behind the commitment</h2>
        <p className="text-sm text-[#B7BEC8] mt-4 max-w-2xl leading-relaxed">
          Our leadership team is focused on building a dependable trading business grounded in product quality, genuine supply, hygienic handling, and long-term business relationships.
        </p>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: 'Shaik Muhammad Imran', role: 'Chief Executive Officer (CEO)' },
            { name: 'Shaik Mohiddin', role: 'Co-Director' },
            { name: 'Shaik Muhammad Irfan', role: 'Co-Director' }
          ].map((person) => (
            <div key={person.name} className="p-7 rounded-lg bg-[#151A22] border border-white/10">
              <div className="w-10 h-[2px] bg-[#D6B56D] mb-5" />
              <h3 className="font-display text-xl text-white">{person.name}</h3>
              <p className="font-nav text-[11px] tracking-[0.14em] uppercase text-[#D6B56D] mt-2">{person.role}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-20">
        <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Our Commitments</span>
        <div className="mt-7 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { title: 'Genuine Products', body: 'We aim to supply products that match the agreed description, specifications, and commercial terms.' },
            { title: 'Hygienic Handling', body: 'We prioritize clean handling, suitable packaging, and care appropriate to the product and journey.' },
            { title: 'Quality Attention', body: 'Grades, sizes, condition, and product documentation are discussed and confirmed before order commitment.' },
            { title: 'Transparent Communication', body: 'We believe in clear updates, honest product information, and straightforward business discussions.' },
            { title: 'Responsible Sourcing', body: 'We coordinate with our own operations and supply partners, including Farm Origin for edible oils.' },
            { title: 'Long-Term Relationships', body: 'We seek lasting partnerships with buyers and suppliers through consistency and mutual trust.' }
          ].map((card) => (
            <div key={card.title} className="p-7 rounded-lg bg-[#151A22] border border-white/10">
              <div className="w-8 h-[2px] bg-[#D6B56D] mb-4" />
              <h3 className="font-display text-xl text-white">{card.title}</h3>
              <p className="text-sm text-[#B7BEC8] mt-3 leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-[#B7BEC8]/60 mt-10 leading-relaxed">
        Product availability, grades, origin, packaging, certifications, inspection arrangements, and export documentation are confirmed against each order and destination-market requirements. No certification or regulatory approval is implied unless specifically documented.
      </p>
    </div>
  </div>
);

const ProductsPage = ({ categories, onOpenProduct, onEnquireProduct }) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    return categories.filter((c) => {
      const matchesFilter = filter === 'All' || c.name === filter;
      const matchesSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.shortDescription.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [categories, search, filter]);

  return (
    <div className="pt-32 pb-24 bg-[#080B10]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10">
          <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Product Catalogue</span>
          <h1 className="font-display text-4xl sm:text-5xl text-white mt-3">Products &amp; Categories</h1>
          <p className="text-sm text-[#B7BEC8] mt-4 leading-relaxed max-w-2xl">
            Explore our current product focus. Product grade, origin, packing, availability, quantity, and destination requirements are confirmed individually before quotation or order acceptance.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-10">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#B7BEC8] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product categories..."
              className="w-full pl-11 pr-4 py-3 rounded bg-[#151A22] border border-white/10 text-sm text-white placeholder:text-[#B7BEC8]/50 focus:outline-none focus:border-[#D6B56D]"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {['All', ...categories.map((c) => c.name)].map((name) => (
              <button
                key={name}
                onClick={() => setFilter(name)}
                className={`px-3.5 py-2 rounded text-xs font-nav tracking-wider uppercase border transition-colors ${
                  filter === name
                    ? 'bg-[#D6B56D] text-[#080B10] border-[#D6B56D] font-semibold'
                    : 'bg-[#151A22] text-[#B7BEC8] border-white/10 hover:border-[#D6B56D]/50'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 rounded-lg bg-[#151A22] border border-white/10">
            <p className="text-[#B7BEC8]">No product categories match your current filter.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((cat) => (
              <div key={cat.id} className="group flex flex-col rounded-lg bg-[#151A22] border border-white/10 hover:border-[#D6B56D]/45 overflow-hidden transition-all">
                <div className="h-48 overflow-hidden"><CategoryArtwork category={cat} /></div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="font-display text-xl text-white">{cat.name}</h3>
                  <p className="text-sm text-[#B7BEC8] mt-2.5 leading-relaxed flex-1">{cat.shortDescription}</p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      onClick={() => onOpenProduct(cat)}
                      className="flex-1 py-2.5 rounded border border-white/15 text-white font-nav text-[11px] tracking-[0.12em] uppercase hover:border-[#D6B56D] hover:text-[#D6B56D] transition-colors"
                    >
                      View Details
                    </button>
                    <button
                      onClick={() => onEnquireProduct(cat.name)}
                      className="flex-1 py-2.5 rounded bg-[#D6B56D] text-[#080B10] font-nav text-[11px] font-semibold tracking-[0.12em] uppercase hover:bg-[#e2c683] transition-colors"
                    >
                      Request Enquiry
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ServicesPage = ({ type, navigate }) => {
  const isExport = type === 'export';
  const steps = isExport ? EXPORT_STEPS : IMPORT_STEPS;
  return (
    <div className="pt-32 pb-24 bg-[#080B10]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">
            {isExport ? 'Outbound Trade Coordination' : 'Inbound Procurement Coordination'}
          </span>
          <h1 className="font-display text-4xl sm:text-5xl text-white mt-3">
            {isExport ? 'Export Services' : 'Import Services'}
          </h1>
          <p className="text-base text-[#B7BEC8] mt-5 leading-relaxed">
            {isExport
              ? 'Our current export focus is fresh produce, especially onions handled through IMRAN EXIM’s own company operations, alongside garlic and tomatoes. We coordinate product specifications, grading discussions, hygienic handling, suitable packing, export documentation, and shipment communication according to each buyer’s requirements. Edible oils, including peanut oil and other varieties, are supplied through our tie-up with Farm Origin, subject to product and supplier confirmation.'
              : 'For import and sourcing enquiries, we discuss the required product, supplier availability, specifications, documentation, and delivery terms with the buyer before confirming whether the requirement can be supported.'}
          </p>
        </div>

        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.num} className="p-7 rounded-lg bg-[#151A22] border border-white/10 hover:border-[#D6B56D]/40 transition-colors">
              <span className="font-display text-3xl text-[#D6B56D]/80">{s.num}</span>
              <h3 className="font-display text-xl text-white mt-4">{s.title}</h3>
              <p className="text-sm text-[#B7BEC8] mt-2.5 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 p-6 rounded-lg bg-[#151A22] border border-[#124B83]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#B7BEC8] leading-relaxed max-w-2xl">
            Regulatory approvals, customs duties, and destination compliance requirements vary by product and market and are coordinated per shipment. No certifications or licenses are claimed unless explicitly provided.
          </p>
          <button
            onClick={() => navigate('#/contact')}
            className="shrink-0 px-6 py-3 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold tracking-[0.14em] uppercase"
          >
            Request a Quote
          </button>
        </div>
      </div>
    </div>
  );
};

const GlobalNetworkPage = ({ settings }) => {
  const [region, setRegion] = useState('Asia-Pacific');
  return (
    <div className="pt-32 pb-24 bg-[#080B10]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Global Network</span>
          <h1 className="font-display text-4xl sm:text-5xl text-white mt-3">Building Connections Across Borders.</h1>
          <p className="text-sm text-[#B7BEC8] mt-4 leading-relaxed">
            Explore the regions where IMRAN EXIM aims to develop buyer and supplier relationships. These are market-interest regions, not claims of established offices or active trade routes.
          </p>
        </div>
        <GlobalNetworkMap regionNotes={settings.regionNotes} selectedRegion={region} onSelectRegion={setRegion} />
      </div>
    </div>
  );
};

const ContactPage = ({ settings, categories, preselectedProduct, user, onWhatsApp }) => (
  <div className="pt-32 pb-24 bg-[#080B10]">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-12">
        <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Contact Us</span>
        <h1 className="font-display text-4xl sm:text-5xl text-white mt-3">Start a Trade Conversation</h1>
        <p className="text-sm text-[#B7BEC8] mt-4">Submit a business enquiry using the form. Official contact channels will be displayed here once confirmed.</p>
      </div>

      <div className="grid lg:grid-cols-12 gap-10">
        {/* Editable Contact Info */}
        <div className="lg:col-span-5 space-y-5">
          <div className="p-7 rounded-lg bg-[#151A22] border border-white/10 space-y-5">
            <h3 className="font-display text-xl text-white">Corporate Desk</h3>
            {[
              { icon: MapPin, label: 'Company Address', value: settings.address },
              { icon: Mail, label: 'Business Email', value: settings.email },
              { icon: Phone, label: 'Contact Number', value: settings.phone },
              { icon: MessageSquare, label: 'WhatsApp Number', value: settings.whatsapp },
              { icon: Clock, label: 'Business Hours', value: settings.businessHours }
            ].map((row) => {
              const Icon = row.icon;
              return (
                <div key={row.label} className="flex items-start gap-3.5">
                  <div className="p-2 rounded bg-[#080B10] border border-[#D6B56D]/25 shrink-0">
                    <Icon className="w-4 h-4 text-[#D6B56D]" />
                  </div>
                  <div>
                    <p className="font-nav text-[10px] tracking-[0.16em] uppercase text-[#D6B56D]">{row.label}</p>
                    <p className="text-sm text-[#B7BEC8] mt-0.5">{row.value || 'To be confirmed'}</p>
                  </div>
                </div>
              );
            })}
            <button
              onClick={onWhatsApp}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#124B83] text-white font-nav text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#195ea3] transition-colors"
            >
              <MessageSquare className="w-4 h-4" /> WhatsApp Enquiry
            </button>
          </div>

          {/* Google Maps Embed or Placeholder */}
          <div className="rounded-lg overflow-hidden border border-white/10 bg-[#151A22] h-56 flex items-center justify-center">
            {settings.mapsEmbedUrl ? (
              <iframe
                src={settings.mapsEmbedUrl}
                title="IMRAN EXIM PVT LTD Location"
                className="w-full h-full border-0 grayscale contrast-125 opacity-90"
                loading="lazy"
              />
            ) : (
              <div className="text-center p-6">
                <MapPin className="w-7 h-7 text-[#D6B56D]/60 mx-auto mb-2" />
                <p className="text-xs font-nav tracking-[0.14em] uppercase text-white">Map Location Placeholder</p>
                <p className="text-[11px] text-[#B7BEC8] mt-1">Update Google Maps Embed URL in CMS</p>
              </div>
            )}
          </div>
        </div>

        {/* Business Enquiry Form */}
        <div className="lg:col-span-7 p-7 sm:p-9 rounded-lg bg-[#151A22] border border-[#D6B56D]/25">
          <h3 className="font-display text-2xl text-white mb-2">Business Enquiry Form</h3>
          <p className="text-xs text-[#B7BEC8] mb-6">All enquiries are stored directly in our backend database.</p>
          <EnquiryForm categories={categories} preselectedProduct={preselectedProduct} user={user} />
        </div>
      </div>
    </div>
  </div>
);

const NotFoundPage = ({ navigate }) => (
  <div className="min-h-[80vh] flex items-center justify-center pt-28 pb-20 bg-[#080B10] px-4">
    <div className="text-center max-w-lg">
      <p className="font-display text-6xl text-[#D6B56D]">404</p>
      <h1 className="font-display text-2xl sm:text-3xl text-white mt-3">Trade Route Not Found</h1>
      <p className="text-sm text-[#B7BEC8] mt-4">
        The page you requested does not exist or has been relocated.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <button
          onClick={() => navigate('#/')}
          className="px-6 py-3 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold tracking-[0.14em] uppercase"
        >
          Return Home
        </button>
        <button
          onClick={() => navigate('#/contact')}
          className="px-6 py-3 rounded border border-white/20 text-white font-nav text-xs tracking-[0.14em] uppercase hover:border-[#D6B56D]"
        >
          Contact Us
        </button>
      </div>
    </div>
  </div>
);


const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError('Sign-in failed. Check the admin email and password, and confirm Email/Password sign-in is enabled in Firebase.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 pt-32 pb-20 bg-[#080B10]">
      <form onSubmit={submit} className="w-full max-w-md p-8 rounded-lg bg-[#151A22] border border-[#D6B56D]/30 space-y-5">
        <div className="text-center">
          <Lock className="w-8 h-8 text-[#D6B56D] mx-auto mb-3" />
          <p className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Restricted Access</p>
          <h1 className="font-display text-2xl text-white mt-2">Administrator Login</h1>
          <p className="text-xs text-[#B7BEC8] mt-2">Sign in with the administrator account created in Firebase Authentication.</p>
        </div>
        <label className="block text-xs text-[#D6B56D]">Admin email
          <input required type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white" />
        </label>
        <label className="block text-xs text-[#D6B56D]">Password
          <input required type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full px-4 py-3 rounded bg-[#080B10] border border-white/15 text-white" />
        </label>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <button disabled={busy} className="w-full px-6 py-3 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold uppercase disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in securely'}</button>
      </form>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 11. CMS & ENQUIRIES DASHBOARD (#/admin)
// ---------------------------------------------------------------------------
const AdminCMS = ({ user, categories, enquiries, settings }) => {
  const { showToast } = useToast();
  const [tab, setTab] = useState('enquiries');
  const [statusFilter, setStatusFilter] = useState('All');
  const [editingCat, setEditingCat] = useState(null);
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  const initDefaultCategories = async () => {
    if (!user) return;
    setSaving(true);
    try {
      for (const c of DEFAULT_CATEGORIES) {
        await setDoc(docRef('categories', c.id), c);
      }
      showToast('Default placeholder categories initialized in Firestore.', 'success');
    } catch (e) {
      showToast('Failed to initialize categories.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveCategory = async (e) => {
    e.preventDefault();
    if (!user || !editingCat?.name?.trim()) return;
    setSaving(true);
    try {
      const id = editingCat.id || editingCat.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      await setDoc(docRef('categories', id), { ...editingCat, id });
      setEditingCat(null);
      showToast('Product category saved.', 'success');
    } catch (e) {
      showToast('Error saving category.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(docRef('categories', id));
      showToast('Category deleted.', 'info');
    } catch (e) {
      showToast('Error deleting category.', 'error');
    }
  };

  const updateEnquiryStatus = async (id, status) => {
    if (!user) return;
    try {
      await updateDoc(docRef('enquiries', id), { status });
      showToast(`Enquiry marked as ${status}.`, 'success');
    } catch (e) {
      showToast('Error updating status.', 'error');
    }
  };

  const deleteEnquiry = async (id) => {
    if (!user) return;
    try {
      await deleteDoc(docRef('enquiries', id));
      showToast('Enquiry deleted.', 'info');
    } catch (e) {
      showToast('Error deleting enquiry.', 'error');
    }
  };

  const exportCSV = () => {
    const headers = ['Reference ID', 'Date', 'Full Name', 'Company', 'Email', 'Mobile', 'Country', 'Type', 'Product', 'Quantity', 'Status', 'Message'];
    const rows = enquiries.map((enq) => [
      enq.id, enq.createdAtIso || '', enq.fullName, enq.companyName, enq.email, enq.mobile,
      enq.country, enq.enquiryType, enq.productInterestedIn, enq.estimatedQuantity, enq.status,
      (enq.message || '').replace(/"/g, '""')
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((v) => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `imran-exim-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const saveSettings = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      await setDoc(docRef('siteSettings', 'global'), settingsDraft);
      showToast('Site settings & contact details updated.', 'success');
    } catch (e) {
      showToast('Error saving site settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLogoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setSettingsDraft((prev) => ({ ...prev, logoUrl: reader.result }));
    reader.readAsDataURL(file);
  };

  const filteredEnquiries = enquiries.filter((e) => statusFilter === 'All' || e.status === statusFilter);

  return (
    <div className="pt-32 pb-24 bg-[#080B10] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
          <div>
            <span className="font-nav text-[11px] tracking-[0.22em] uppercase text-[#D6B56D]">Management Console</span>
            <h1 className="font-display text-3xl sm:text-4xl text-white mt-2">IMRAN EXIM CMS</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => import('firebase/auth').then(({ signOut }) => signOut(auth))} className="px-3 py-2 rounded border border-white/15 text-[#B7BEC8] text-xs uppercase hover:border-[#D6B56D]">Sign out</button>
            {[
              { id: 'enquiries', label: `Enquiries (${enquiries.length})`, icon: Inbox },
              { id: 'categories', label: 'Products CMS', icon: Package },
              { id: 'settings', label: 'Site Settings', icon: Settings }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded text-xs font-nav tracking-wider uppercase border transition-colors ${
                    tab === t.id
                      ? 'bg-[#D6B56D] text-[#080B10] border-[#D6B56D] font-semibold'
                      : 'bg-[#151A22] text-[#B7BEC8] border-white/10 hover:border-[#D6B56D]/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ENQUIRIES TAB */}
        {tab === 'enquiries' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {['All', 'New', 'Reviewed', 'Contacted', 'Archived'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded text-xs font-nav uppercase border ${
                      statusFilter === st
                        ? 'border-[#D6B56D] text-[#D6B56D] bg-[#D6B56D]/10'
                        : 'border-white/10 text-[#B7BEC8] bg-[#151A22]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                onClick={exportCSV}
                disabled={enquiries.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2 rounded border border-[#D6B56D]/40 text-[#D6B56D] text-xs font-nav uppercase hover:bg-[#D6B56D]/10 disabled:opacity-40"
              >
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="p-12 text-center rounded-lg bg-[#151A22] border border-white/10 text-[#B7BEC8] text-sm">
                No business enquiries found for this filter.
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredEnquiries.map((enq) => (
                  <div key={enq.id} className="p-6 rounded-lg bg-[#151A22] border border-white/10 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg text-white">
                          {enq.fullName} <span className="text-sm text-[#B7BEC8] font-body">— {enq.companyName}</span>
                        </p>
                        <p className="text-xs text-[#D6B56D] mt-1">
                          {enq.enquiryType} • {enq.productInterestedIn} • Qty: {enq.estimatedQuantity}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={enq.status || 'New'}
                          onChange={(e) => updateEnquiryStatus(enq.id, e.target.value)}
                          className="px-3 py-1.5 rounded bg-[#080B10] border border-[#D6B56D]/30 text-xs text-white"
                        >
                          <option value="New">New</option>
                          <option value="Reviewed">Reviewed</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Archived">Archived</option>
                        </select>
                        <button onClick={() => deleteEnquiry(enq.id)} className="p-1.5 rounded text-red-400 hover:bg-red-950/50">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#B7BEC8] leading-relaxed">{enq.message}</p>
                    <div className="pt-3 border-t border-white/10 flex flex-wrap gap-4 text-xs text-[#B7BEC8]/80">
                      <span>{enq.email}</span>
                      <span>{enq.mobile}</span>
                      <span>{enq.country}</span>
                      <span className="font-mono text-[#D6B56D]/80">Ref: {enq.id}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CATEGORIES CMS TAB */}
        {tab === 'categories' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setEditingCat({ name: '', shortDescription: '', detailedDescription: '', imageUrl: '', displayOrder: categories.length + 1 })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold uppercase"
              >
                <Plus className="w-4 h-4" /> Add Category
              </button>
              <button
                onClick={initDefaultCategories}
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-white/20 text-white font-nav text-xs uppercase hover:border-[#D6B56D]"
              >
                <RefreshCw className="w-4 h-4" /> Initialize Default Placeholder Categories
              </button>
            </div>

            {editingCat && (
              <form onSubmit={saveCategory} className="p-6 rounded-lg bg-[#151A22] border border-[#D6B56D]/40 space-y-4">
                <h3 className="font-display text-xl text-white">{editingCat.id ? 'Edit Category' : 'New Category'}</h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    value={editingCat.name}
                    onChange={(e) => setEditingCat({ ...editingCat, name: e.target.value })}
                    placeholder="Category Name"
                    className="px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                  />
                  <input
                    value={editingCat.imageUrl || ''}
                    onChange={(e) => setEditingCat({ ...editingCat, imageUrl: e.target.value })}
                    placeholder="Image URL (optional)"
                    className="px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                  />
                </div>
                <textarea
                  rows={2}
                  value={editingCat.shortDescription}
                  onChange={(e) => setEditingCat({ ...editingCat, shortDescription: e.target.value })}
                  placeholder="Short description"
                  className="w-full px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                />
                <div className="flex gap-3">
                  <button type="submit" disabled={saving} className="px-6 py-2.5 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold uppercase">
                    Save Category
                  </button>
                  <button type="button" onClick={() => setEditingCat(null)} className="px-6 py-2.5 rounded border border-white/15 text-[#B7BEC8] font-nav text-xs uppercase">
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((c) => (
                <div key={c.id} className="p-5 rounded-lg bg-[#151A22] border border-white/10 flex flex-col">
                  <h4 className="font-display text-lg text-white">{c.name}</h4>
                  <p className="text-xs text-[#B7BEC8] mt-2 flex-1">{c.shortDescription}</p>
                  <div className="mt-4 pt-3 border-t border-white/10 flex gap-3">
                    <button onClick={() => setEditingCat(c)} className="text-xs text-[#D6B56D] inline-flex items-center gap-1">
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => deleteCategory(c.id)} className="text-xs text-red-400 inline-flex items-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SITE SETTINGS TAB */}
        {tab === 'settings' && (
          <form onSubmit={saveSettings} className="p-7 rounded-lg bg-[#151A22] border border-white/10 space-y-5">
            <h3 className="font-display text-2xl text-white">Logo &amp; Corporate Contact Settings</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-nav uppercase text-[#D6B56D] mb-1.5">Logo URL (or upload file below)</label>
                <input
                  value={settingsDraft.logoUrl || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, logoUrl: e.target.value })}
                  placeholder="https://... or upload 1000415311.jpg"
                  className="w-full px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                />
                <label className="mt-2 inline-flex items-center gap-2 text-xs text-[#B7BEC8] cursor-pointer hover:text-[#D6B56D]">
                  <Upload className="w-3.5 h-3.5" /> Upload Logo Image File
                  <input type="file" accept="image/*" onChange={handleLogoFile} className="hidden" />
                </label>
              </div>
              <div>
                <label className="block text-[11px] font-nav uppercase text-[#D6B56D] mb-1.5">WhatsApp Number</label>
                <input
                  value={settingsDraft.whatsapp || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, whatsapp: e.target.value })}
                  className="w-full px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-nav uppercase text-[#D6B56D] mb-1.5">Business Email</label>
                <input
                  value={settingsDraft.email || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-nav uppercase text-[#D6B56D] mb-1.5">Contact Number</label>
                <input
                  value={settingsDraft.phone || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-nav uppercase text-[#D6B56D] mb-1.5">Company Address</label>
                <input
                  value={settingsDraft.address || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })}
                  className="w-full px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-nav uppercase text-[#D6B56D] mb-1.5">Google Maps Embed URL</label>
                <input
                  value={settingsDraft.mapsEmbedUrl || ''}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, mapsEmbedUrl: e.target.value })}
                  placeholder="https://www.google.com/maps/embed?..."
                  className="w-full px-4 py-2.5 rounded bg-[#080B10] border border-white/15 text-sm text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 rounded bg-[#D6B56D] text-[#080B10] font-nav text-xs font-semibold uppercase"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// 12. FOOTER
// ---------------------------------------------------------------------------
const Footer = ({ navigate, settings, onOpenLegal }) => (
  <footer className="bg-[#080B10] border-t border-[#D6B56D]/20 pt-16 pb-10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
        <div className="md:col-span-5">
          <BrandLogo logoUrl={settings.logoUrl} />
          <p className="text-sm text-[#B7BEC8] mt-4 max-w-sm leading-relaxed">
            {settings.tagline}
          </p>
        </div>
        <div className="md:col-span-4">
          <h4 className="font-nav text-xs tracking-[0.18em] uppercase text-[#D6B56D] mb-4">Quick Links</h4>
          <div className="grid grid-cols-2 gap-2.5 text-sm text-[#B7BEC8]">
            {[
              { label: 'Home', path: '#/' },
              { label: 'About', path: '#/about' },
              { label: 'Products', path: '#/products' },
              { label: 'Export', path: '#/export' },
              { label: 'Import', path: '#/import' },
              { label: 'Contact', path: '#/contact' }
            ].map((l) => (
              <button key={l.path} onClick={() => navigate(l.path)} className="text-left hover:text-[#D6B56D] transition-colors">
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="md:col-span-3">
          <h4 className="font-nav text-xs tracking-[0.18em] uppercase text-[#D6B56D] mb-4">Social Media</h4>
          <div className="flex flex-col gap-2.5 text-sm text-[#B7BEC8]">
            {['LinkedIn', 'Instagram', 'Facebook'].map((name) => {
              const url = settings[`${name.toLowerCase()}Url`];
              return url ? (
                <a key={name} href={url} target="_blank" rel="noreferrer" className="hover:text-[#D6B56D] inline-flex items-center gap-1.5">
                  {name} <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span key={name} className="text-[#B7BEC8]/60">{name}</span>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B7BEC8]/80">
        <p>Copyright © 2026 IMRAN EXIM PVT LTD. All Rights Reserved.</p>
        <div className="flex flex-wrap items-center gap-4">
          <button onClick={() => onOpenLegal('privacy')} className="hover:text-[#D6B56D]">Privacy Policy</button>
          <span>|</span>
          <button onClick={() => onOpenLegal('terms')} className="hover:text-[#D6B56D]">Terms &amp; Conditions</button>
          <span>|</span>
          <button onClick={() => navigate('#/admin')} className="text-[#D6B56D]/80 hover:text-[#D6B56D] inline-flex items-center gap-1">
            <Lock className="w-3 h-3" /> Manage Site (CMS)
          </button>
        </div>
      </div>
    </div>
  </footer>
);

// ---------------------------------------------------------------------------
// 13. MAIN APP COMPONENT
// ---------------------------------------------------------------------------
function AppContent() {
  const { showToast } = useToast();
  const [user, setUser] = useState(null);
  const [route, setRoute] = useState(window.location.hash || '#/');
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [enquiries, setEnquiries] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [preselectedProduct, setPreselectedProduct] = useState('');
  const [legalType, setLegalType] = useState(null);

  // RULE 3: Authenticate FIRST before any Firestore query
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  // Firestore Listeners guarded by if (!user) return;
  useEffect(() => {
    if (!user) return;
    const unsubCats = onSnapshot(
      colRef('categories'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          list.sort((a, b) => (a.displayOrder || 99) - (b.displayOrder || 99));
          setCategories(list);
        }
      },
      (err) => console.error('Categories snapshot error:', err)
    );
    const unsubSettings = onSnapshot(
      docRef('siteSettings', 'global'),
      (snap) => {
        if (snap.exists()) {
          setSettings((prev) => ({ ...prev, ...snap.data() }));
        }
      },
      (err) => console.error('Settings snapshot error:', err)
    );
    const unsubEnq = onSnapshot(
      colRef('enquiries'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
        setEnquiries(list);
      },
      (err) => console.error('Enquiries snapshot error:', err)
    );
    return () => {
      unsubCats();
      unsubSettings();
      unsubEnq();
    };
  }, [user]);

  useEffect(() => {
    const onHash = () => {
      setRoute(window.location.hash || '#/');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (path) => {
    window.location.hash = path;
    setRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEnquireProduct = (productName) => {
    setSelectedProduct(null);
    setPreselectedProduct(productName);
    navigate('#/contact');
  };

  const handleWhatsApp = () => {
    const raw = (settings.whatsapp || '').replace(/\D/g, '');
    if (!raw || raw.length < 7) {
      showToast('Official WhatsApp number is not yet configured. Please update it in the CMS Settings.', 'info');
      return;
    }
    const text = encodeURIComponent('Hello IMRAN EXIM PVT LTD, I would like to discuss a business enquiry.');
    window.open(`https://wa.me/${raw}?text=${text}`, '_blank', 'noreferrer');
  };

  const cleanRoute = route.split('?')[0] || '#/';

  const renderPage = () => {
    switch (cleanRoute) {
      case '#/':
      case '':
        return (
          <HomePage
            navigate={navigate}
            categories={categories}
            settings={settings}
            onOpenProduct={setSelectedProduct}
            onEnquireProduct={handleEnquireProduct}
          />
        );
      case '#/about':
        return <AboutPage settings={settings} />;
      case '#/products':
        return (
          <ProductsPage
            categories={categories}
            onOpenProduct={setSelectedProduct}
            onEnquireProduct={handleEnquireProduct}
          />
        );
      case '#/export':
        return <ServicesPage type="export" navigate={navigate} />;
      case '#/import':
        return <ServicesPage type="import" navigate={navigate} />;
      case '#/global-network':
        return <GlobalNetworkPage settings={settings} />;
      case '#/contact':
        return (
          <ContactPage
            settings={settings}
            categories={categories}
            preselectedProduct={preselectedProduct}
            user={user}
            onWhatsApp={handleWhatsApp}
          />
        );
      case '#/admin':
        return (!user || user.isAnonymous || user.uid !== import.meta.env.VITE_FIREBASE_ADMIN_UID)
          ? <AdminLogin />
          : <AdminCMS user={user} categories={categories} enquiries={enquiries} settings={settings} />;
      default:
        return <NotFoundPage navigate={navigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080B10] text-white flex flex-col">
      <CustomStyles />
      <Header currentRoute={cleanRoute} navigate={navigate} logoUrl={settings.logoUrl} />
      <main className="flex-1">{renderPage()}</main>
      <Footer navigate={navigate} settings={settings} onOpenLegal={setLegalType} />

      {/* Subtle Floating WhatsApp Button */}
      <button
        onClick={handleWhatsApp}
        aria-label="WhatsApp Enquiry"
        className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full bg-[#124B83] border border-[#D6B56D]/40 text-white shadow-xl hover:bg-[#D6B56D] hover:text-[#080B10] transition-all"
      >
        <MessageSquare className="w-5 h-5" />
      </button>

      <ProductDetailModal
        category={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onEnquire={handleEnquireProduct}
      />
      <LegalModal type={legalType} onClose={() => setLegalType(null)} />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}