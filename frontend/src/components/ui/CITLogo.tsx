interface CITLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
}

// CIT Official Logo - Yellow background with dark blue butterfly
export const CITLogo = ({ className = "", size = "md", showTagline = false }: CITLogoProps) => {
  const sizes = {
    sm: { width: 40, height: 40, textSize: "text-[4px]", taglineSize: "text-[2px]" },
    md: { width: 56, height: 56, textSize: "text-[6px]", taglineSize: "text-[3px]" },
    lg: { width: 80, height: 80, textSize: "text-[8px]", taglineSize: "text-[4px]" },
    xl: { width: 120, height: 120, textSize: "text-[12px]", taglineSize: "text-[6px]" },
  };

  const { width, height } = sizes[size];

  return (
    <div className={`flex-shrink-0 ${className}`}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Yellow rounded background */}
        <rect x="2" y="2" width="96" height="96" rx="12" fill="#FFEB00" />
        
        {/* Dark blue butterfly */}
        <g fill="#1a237e">
          {/* Left wing (top) */}
          <ellipse cx="42" cy="35" rx="18" ry="22" transform="rotate(-25 42 35)" />
          {/* Right wing (top) */}
          <ellipse cx="68" cy="28" rx="16" ry="20" transform="rotate(15 68 28)" />
          {/* Left wing (bottom) */}
          <ellipse cx="40" cy="60" rx="12" ry="16" transform="rotate(-15 40 60)" />
          {/* Right wing (bottom) */}
          <ellipse cx="65" cy="55" rx="10" ry="14" transform="rotate(20 65 55)" />
          {/* Body */}
          <ellipse cx="52" cy="50" rx="4" ry="20" />
        </g>

        {/* CHENNAI text */}
        <text x="8" y="22" fill="#1a237e" fontSize="11" fontWeight="900" fontFamily="Arial Black, sans-serif">
          CHENNAI
        </text>
        
        {/* INSTITUTE OF text */}
        <text x="8" y="50" fill="#1a237e" fontSize="9" fontWeight="700" fontFamily="Arial, sans-serif" fontStyle="italic">
          INSTITUTE OF
        </text>
        
        {/* TECHNOLOGY text */}
        <text x="8" y="72" fill="#1a237e" fontSize="11" fontWeight="900" fontFamily="Arial Black, sans-serif">
          TECHNOLOGY
        </text>

      </svg>
    </div>
  );
};

// Simple square logo version for sidebar/compact use
export const CITLogoSquare = ({ className = "", size = "md" }: Omit<CITLogoProps, "showTagline">) => {
  const sizes = {
    sm: 32,
    md: 40,
    lg: 48,
    xl: 64,
  };

  const dimension = sizes[size];

  return (
    <div 
      className={`rounded-lg bg-[#FFEB00] flex items-center justify-center flex-shrink-0 ${className}`}
      style={{ width: dimension, height: dimension }}
    >
      <svg
        width={dimension * 0.7}
        height={dimension * 0.7}
        viewBox="0 0 50 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Dark blue butterfly */}
        <g fill="#1a237e">
          {/* Left wing (top) */}
          <ellipse cx="18" cy="15" rx="10" ry="12" transform="rotate(-25 18 15)" />
          {/* Right wing (top) */}
          <ellipse cx="35" cy="12" rx="9" ry="11" transform="rotate(15 35 12)" />
          {/* Left wing (bottom) */}
          <ellipse cx="17" cy="32" rx="7" ry="9" transform="rotate(-15 17 32)" />
          {/* Right wing (bottom) */}
          <ellipse cx="34" cy="30" rx="6" ry="8" transform="rotate(20 34 30)" />
          {/* Body */}
          <ellipse cx="25" cy="24" rx="2.5" ry="12" />
        </g>
      </svg>
    </div>
  );
};

// Text version for when we need just the name
export const CITLogoWithText = ({ className = "" }: { className?: string }) => {
  return (
      <div className={`flex items-center gap-3 ${className}`}>
      <CITLogoSquare size="md" />
      <div className="min-w-0">
        <h1 className="text-white font-bold text-sm leading-tight">
          Chennai Institute of Technology
        </h1>
      </div>
    </div>
  );
};

export default CITLogo;
