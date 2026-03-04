export default function MapCompass() {
  return (
    <div className="map-compass" title="North">
      <svg viewBox="0 0 48 48" className="w-10 h-10">
        <defs>
          <linearGradient id="compassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>
        </defs>
        <circle cx="24" cy="24" r="21" fill="rgba(15,23,42,0.95)" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
        <path
          d="M24 6 L27 24 L24 42 L21 24 Z"
          fill="url(#compassGrad)"
          stroke="rgba(255,255,255,0.25)"
          strokeWidth="0.5"
        />
        <path
          d="M24 6 L21 24 L24 42 L27 24 Z"
          fill="rgba(255,255,255,0.12)"
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="0.5"
        />
        <text x="24" y="13" textAnchor="middle" fill="#60A5FA" fontSize="9" fontWeight="bold">N</text>
        <circle cx="24" cy="24" r="2.5" fill="rgba(59,130,246,0.6)" />
      </svg>
    </div>
  );
}
