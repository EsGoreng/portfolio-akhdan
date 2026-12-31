import React from "react";

interface IllustrationProps {
  roleId: string;
}

/**
 * Role 1: Fullstack AI Assisted Developer — Agile Sprint Cycle Illustration
 * Backlog -> Iterative Sprint Loop (Plan, Build, Review) -> Shipped Increment
 */
function AgileSprintIllustration() {
  return (
    <svg
      viewBox="0 0 540 230"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Agile sprint workflow illustration: Backlog feeding into Plan, Build, and Review sprint loop, shipping incremental releases"
    >
      <defs>
        <marker
          id="agileArrow"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 7 4 L 1 7 z" fill="#122319" fillOpacity="0.55" />
        </marker>
        <marker
          id="agileArrowAccent"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 7 4 L 1 7 z" fill="#9E562C" />
        </marker>
      </defs>

      {/* Subtle dotted grid */}
      <g fill="#122319" fillOpacity="0.08">
        {[24, 64, 104, 144, 184, 224, 264, 304, 344, 384, 424, 464, 504].map(
          (x) =>
            [24, 64, 104, 144, 184, 214].map((y) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1" />
            ))
        )}
      </g>

      {/* Left: Product Backlog Stack */}
      <g className="motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_both]">
        <rect
          x="18"
          y="56"
          width="106"
          height="118"
          rx="6"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.18"
        />
        <text
          x="30"
          y="76"
          fontSize="9"
          fontWeight="600"
          letterSpacing="0.1em"
          fill="#455248"
        >
          BACKLOG
        </text>
        {/* 3 Ticket rows */}
        <g transform="translate(28, 86)">
          <rect
            width="86"
            height="20"
            rx="3"
            fill="#ECE5D8"
            stroke="#122319"
            strokeOpacity="0.12"
          />
          <circle cx="10" cy="10" r="3" fill="#9E562C" />
          <rect x="19" y="8" width="44" height="4" rx="2" fill="#122319" fillOpacity="0.65" />
        </g>
        <g transform="translate(28, 113)">
          <rect
            width="86"
            height="20"
            rx="3"
            fill="#ECE5D8"
            stroke="#122319"
            strokeOpacity="0.12"
          />
          <circle cx="10" cy="10" r="3" fill="#6B755E" />
          <rect x="19" y="8" width="52" height="4" rx="2" fill="#122319" fillOpacity="0.45" />
        </g>
        <g transform="translate(28, 140)">
          <rect
            width="86"
            height="20"
            rx="3"
            fill="#ECE5D8"
            stroke="#122319"
            strokeOpacity="0.12"
          />
          <circle cx="10" cy="10" r="3" fill="#122319" fillOpacity="0.35" />
          <rect x="19" y="8" width="36" height="4" rx="2" fill="#122319" fillOpacity="0.3" />
        </g>
      </g>

      {/* Connector: Backlog -> Sprint Loop */}
      <path
        d="M 124 115 L 182 115"
        fill="none"
        stroke="#122319"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        markerEnd="url(#agileArrow)"
        strokeDasharray="64"
        style={{ "--stroke-len": 64 } as React.CSSProperties}
        className="motion-safe:animate-[needs-stroke_420ms_cubic-bezier(0.22,1,0.36,1)_160ms_both]"
      />

      {/* Center: Agile Sprint Loop */}
      <g transform="translate(268, 115)">
        {/* Outer guide ring */}
        <circle
          cx="0"
          cy="0"
          r="76"
          fill="#F4EFE6"
          fillOpacity="0.55"
          stroke="#122319"
          strokeOpacity="0.12"
          strokeDasharray="4 4"
        />
        {/* Main sprint cycle ring */}
        <circle
          cx="0"
          cy="0"
          r="62"
          fill="none"
          stroke="#122319"
          strokeOpacity="0.22"
          strokeWidth="2"
        />
        {/* Animated walnut arc spinning smoothly along the cycle */}
        <g className="motion-safe:animate-[needs-spin-slow_14s_linear_infinite]">
          <path
            d="M 0 -62 A 62 62 0 0 1 56 -26"
            fill="none"
            stroke="#9E562C"
            strokeWidth="2.5"
            strokeLinecap="round"
            markerEnd="url(#agileArrowAccent)"
          />
          <path
            d="M 30 54 A 62 62 0 0 1 -48 39"
            fill="none"
            stroke="#9E562C"
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Center badge */}
        <circle
          cx="0"
          cy="0"
          r="28"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.16"
        />
        <text
          x="0"
          y="-2"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          letterSpacing="0.08em"
          fill="#122319"
        >
          SPRINT
        </text>
        <text
          x="0"
          y="10"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="500"
          fill="#9E562C"
        >
          ITERATE
        </text>

        {/* Node 1: Plan (Top) */}
        <g
          transform="translate(0, -62)"
          className="motion-safe:animate-[needs-fade_400ms_cubic-bezier(0.22,1,0.36,1)_260ms_both]"
        >
          <rect
            x="-32"
            y="-12"
            width="64"
            height="24"
            rx="12"
            fill="#F4EFE6"
            stroke="#122319"
            strokeOpacity="0.28"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="600"
            fill="#122319"
          >
            01 Plan
          </text>
        </g>

        {/* Node 2: Build (Bottom Right) */}
        <g
          transform="translate(54, 34)"
          className="motion-safe:animate-[needs-fade_400ms_cubic-bezier(0.22,1,0.36,1)_400ms_both]"
        >
          <rect
            x="-34"
            y="-12"
            width="68"
            height="24"
            rx="12"
            fill="#122319"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="600"
            fill="#FAF6EF"
          >
            02 Build
          </text>
        </g>

        {/* Node 3: Review (Bottom Left) */}
        <g
          transform="translate(-54, 34)"
          className="motion-safe:animate-[needs-fade_400ms_cubic-bezier(0.22,1,0.36,1)_540ms_both]"
        >
          <rect
            x="-37"
            y="-12"
            width="74"
            height="24"
            rx="12"
            fill="#F4EFE6"
            stroke="#9E562C"
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="3"
            textAnchor="middle"
            fontSize="9.5"
            fontWeight="600"
            fill="#9E562C"
          >
            03 Review
          </text>
        </g>
      </g>

      {/* Connector: Sprint Loop -> Ship Release */}
      <path
        d="M 352 115 L 408 115"
        fill="none"
        stroke="#9E562C"
        strokeWidth="1.5"
        markerEnd="url(#agileArrowAccent)"
        strokeDasharray="64"
        style={{ "--stroke-len": 64 } as React.CSSProperties}
        className="motion-safe:animate-[needs-stroke_420ms_cubic-bezier(0.22,1,0.36,1)_620ms_both]"
      />

      {/* Right: Shipped Increment Card */}
      <g className="motion-safe:animate-[needs-fade_440ms_cubic-bezier(0.22,1,0.36,1)_700ms_both]">
        <rect
          x="416"
          y="66"
          width="106"
          height="98"
          rx="6"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.22"
        />
        <rect
          x="416"
          y="66"
          width="106"
          height="24"
          rx="6"
          fill="#122319"
        />
        <rect x="416" y="82" width="106" height="8" fill="#122319" />
        <text
          x="428"
          y="82"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="0.08em"
          fill="#FAF6EF"
        >
          RELEASE
        </text>
        <circle cx="508" cy="78" r="3" fill="#9E562C" />

        {/* Checkmark + live version */}
        <circle cx="440" cy="116" r="11" fill="#ECE5D8" stroke="#9E562C" strokeWidth="1.2" />
        <path
          d="M 435 116 L 438.5 119.5 L 445.5 112.5"
          fill="none"
          stroke="#9E562C"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x="458" y="114" fontSize="10" fontWeight="600" fill="#122319">
          v1.x Ship
        </text>
        <text x="458" y="126" fontSize="8" fill="#455248">
          Live build
        </text>

        {/* Mini progress bars */}
        <rect x="428" y="142" width="82" height="4" rx="2" fill="#ECE5D8" />
        <rect x="428" y="142" width="64" height="4" rx="2" fill="#6B755E" />
        <rect x="428" y="151" width="82" height="4" rx="2" fill="#ECE5D8" />
        <rect x="428" y="151" width="48" height="4" rx="2" fill="#9E562C" />
      </g>
    </svg>
  );
}

/**
 * Role 2: Art Director — Visual Direction, Layout Grid & Brand System Canvas
 */
function ArtDirectionIllustration() {
  return (
    <svg
      viewBox="0 0 540 230"
      className="h-auto w-full select-none"
      role="img"
      aria-label="Art direction canvas illustration showing layout grid guides, typography specimen, visual composition, and color palette tokens"
    >
      {/* Main Artboard with Crop Marks */}
      <g className="motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_both]">
        {/* Crop marks */}
        <g stroke="#122319" strokeOpacity="0.35" strokeWidth="1">
          <path d="M 22 26 L 30 26 M 26 22 L 26 30" />
          <path d="M 340 26 L 348 26 M 344 22 L 344 30" />
          <path d="M 22 204 L 30 204 M 26 200 L 26 208" />
          <path d="M 340 204 L 348 204 M 344 200 L 344 208" />
        </g>

        {/* Artboard surface */}
        <rect
          x="32"
          y="32"
          width="306"
          height="166"
          rx="4"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.2"
        />

        {/* Swiss 4-column grid guides */}
        <g stroke="#9E562C" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 3">
          <line x1="108" y1="32" x2="108" y2="198" />
          <line x1="185" y1="32" x2="185" y2="198" />
          <line x1="262" y1="32" x2="262" y2="198" />
          <line x1="32" y1="115" x2="338" y2="115" />
        </g>

        {/* Artboard Header Bar */}
        <text
          x="46"
          y="50"
          fontSize="8"
          fontWeight="600"
          letterSpacing="0.14em"
          fill="#455248"
        >
          LAYOUT GRID · 12 COL
        </text>
        <line
          x1="46"
          y1="57"
          x2="324"
          y2="57"
          stroke="#122319"
          strokeOpacity="0.22"
        />
      </g>

      {/* Typography Specimen */}
      <g className="motion-safe:animate-[needs-fade_440ms_cubic-bezier(0.22,1,0.36,1)_220ms_both]">
        <text
          x="46"
          y="104"
          fontSize="44"
          fontWeight="500"
          fontStyle="italic"
          fill="#122319"
          letterSpacing="-0.03em"
        >
          Aa
        </text>
        <rect x="46" y="124" width="118" height="6" rx="2" fill="#122319" fillOpacity="0.72" />
        <rect x="46" y="136" width="96" height="4" rx="2" fill="#455248" fillOpacity="0.45" />
        <rect x="46" y="145" width="108" height="4" rx="2" fill="#455248" fillOpacity="0.35" />
        <rect x="46" y="154" width="76" height="4" rx="2" fill="#455248" fillOpacity="0.35" />

        {/* Baseline badge */}
        <rect
          x="46"
          y="170"
          width="74"
          height="16"
          rx="8"
          fill="#ECE5D8"
          stroke="#122319"
          strokeOpacity="0.16"
        />
        <text x="83" y="181" textAnchor="middle" fontSize="8" fontWeight="600" fill="#122319">
          Scale 1.25×
        </text>
      </g>

      {/* Focal Composition Frame inside Artboard */}
      <g className="motion-safe:animate-[needs-fade_460ms_cubic-bezier(0.22,1,0.36,1)_360ms_both]">
        <rect
          x="196"
          y="69"
          width="128"
          height="114"
          rx="3"
          fill="#122319"
        />
        {/* Abstract horizon & sun shape */}
        <circle cx="284" cy="102" r="18" fill="#9E562C" />
        <path
          d="M 196 154 Q 242 124 282 146 T 324 138 L 324 183 L 196 183 Z"
          fill="#6B755E"
        />
        {/* Golden-ratio crosshair */}
        <g stroke="#FAF6EF" strokeOpacity="0.45" strokeWidth="0.8">
          <line x1="284" y1="69" x2="284" y2="183" strokeDasharray="2 3" />
          <line x1="196" y1="102" x2="324" y2="102" strokeDasharray="2 3" />
          <circle cx="284" cy="102" r="4" fill="none" />
        </g>
      </g>

      {/* Right Panel: Brand Swatches & Hierarchy Tokens */}
      <g className="motion-safe:animate-[needs-fade_460ms_cubic-bezier(0.22,1,0.36,1)_480ms_both]">
        <rect
          x="362"
          y="32"
          width="156"
          height="166"
          rx="6"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.18"
        />
        <text
          x="376"
          y="52"
          fontSize="8.5"
          fontWeight="600"
          letterSpacing="0.1em"
          fill="#455248"
        >
          VISUAL SYSTEM
        </text>

        {/* 3 Color Swatches */}
        <g transform="translate(376, 62)">
          <rect width="38" height="38" rx="4" fill="#122319" />
          <text x="19" y="50" textAnchor="middle" fontSize="7.5" fill="#455248">
            #122319
          </text>
        </g>
        <g transform="translate(421, 62)">
          <rect width="38" height="38" rx="4" fill="#9E562C" />
          <text x="19" y="50" textAnchor="middle" fontSize="7.5" fill="#455248">
            #9E562C
          </text>
        </g>
        <g transform="translate(466, 62)">
          <rect
            width="38"
            height="38"
            rx="4"
            fill="#6B755E"
          />
          <text x="19" y="50" textAnchor="middle" fontSize="7.5" fill="#455248">
            #6B755E
          </text>
        </g>

        {/* Type Token Rows */}
        <line x1="376" y1="124" x2="504" y2="124" stroke="#122319" strokeOpacity="0.12" />
        <text x="376" y="142" fontSize="13" fontWeight="600" fill="#122319">
          Display H1
        </text>
        <text x="504" y="142" textAnchor="end" fontSize="8" fill="#455248">
          48 / 1.06
        </text>

        <text x="376" y="162" fontSize="10.5" fontWeight="500" fill="#122319">
          Section H2
        </text>
        <text x="504" y="162" textAnchor="end" fontSize="8" fill="#455248">
          28 / 1.2
        </text>

        <text x="376" y="180" fontSize="9" fill="#455248">
          Body Copy
        </text>
        <text x="504" y="180" textAnchor="end" fontSize="8" fill="#455248">
          16 / 1.65
        </text>
      </g>
    </svg>
  );
}

/**
 * Role 3: System Analyst — Entity-Relationship & API Architecture Blueprint
 */
function SystemArchitectureIllustration() {
  return (
    <svg
      viewBox="0 0 540 230"
      className="h-auto w-full select-none"
      role="img"
      aria-label="System architecture and ERD blueprint showing Users, API Core, Orders, and Audit entities connected by cardinality lines"
    >
      {/* Blueprint grid */}
      <g stroke="#122319" strokeOpacity="0.06" strokeWidth="1">
        {[60, 120, 180, 240, 300, 360, 420, 480].map((x) => (
          <line key={`v-${x}`} x1={x} y1="12" x2={x} y2="218" />
        ))}
        {[50, 100, 150, 200].map((y) => (
          <line key={`h-${y}`} x1="12" y1={y} x2="528" y2={y} />
        ))}
      </g>

      {/* Orthogonal Routing Lines */}
      <g fill="none" strokeWidth="1.5">
        {/* USERS -> API CORE */}
        <path
          d="M 142 115 L 204 115"
          stroke="#122319"
          strokeOpacity="0.45"
          strokeDasharray="70"
          style={{ "--stroke-len": 70 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_360ms_cubic-bezier(0.22,1,0.36,1)_220ms_both]"
        />
        {/* API CORE -> ORDERS (upper branch) */}
        <path
          d="M 332 98 L 364 98 L 364 68 L 394 68"
          stroke="#9E562C"
          strokeDasharray="110"
          style={{ "--stroke-len": 110 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_460ms_cubic-bezier(0.22,1,0.36,1)_420ms_both]"
        />
        {/* API CORE -> AUDIT (lower branch) */}
        <path
          d="M 332 132 L 364 132 L 364 168 L 394 168"
          stroke="#122319"
          strokeOpacity="0.4"
          strokeDasharray="110"
          style={{ "--stroke-len": 110 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_460ms_cubic-bezier(0.22,1,0.36,1)_520ms_both]"
        />
      </g>

      {/* Cardinality Badges */}
      <g
        fontSize="8.5"
        fontWeight="700"
        fill="#455248"
        className="motion-safe:animate-[needs-fade_360ms_cubic-bezier(0.22,1,0.36,1)_560ms_both]"
      >
        <text x="150" y="109">1</text>
        <text x="190" y="109">N</text>
        <text x="378" y="62" fill="#9E562C">1..N</text>
        <text x="378" y="162">log</text>
      </g>

      {/* Entity 1: USERS */}
      <g className="motion-safe:animate-[needs-fade_400ms_cubic-bezier(0.22,1,0.36,1)_both]">
        <rect
          x="20"
          y="64"
          width="122"
          height="102"
          rx="5"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.24"
        />
        <rect x="20" y="64" width="122" height="24" rx="5" fill="#122319" />
        <rect x="20" y="80" width="122" height="8" fill="#122319" />
        <text x="32" y="80" fontSize="9" fontWeight="600" letterSpacing="0.08em" fill="#FAF6EF">
          USERS
        </text>
        <text x="32" y="106" fontSize="8.5" fontWeight="600" fill="#9E562C">PK</text>
        <text x="52" y="106" fontSize="8.5" fill="#122319">user_id</text>
        <line x1="30" y1="114" x2="132" y2="114" stroke="#122319" strokeOpacity="0.1" />
        <text x="32" y="129" fontSize="8.5" fill="#455248">role</text>
        <text x="130" y="129" textAnchor="end" fontSize="8" fill="#455248">enum</text>
        <line x1="30" y1="137" x2="132" y2="137" stroke="#122319" strokeOpacity="0.1" />
        <text x="32" y="152" fontSize="8.5" fill="#455248">org_id</text>
        <text x="130" y="152" textAnchor="end" fontSize="8" fill="#6B755E">FK</text>
      </g>

      {/* Center Hub: API / DOMAIN CORE */}
      <g className="motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_260ms_both]">
        <rect
          x="204"
          y="58"
          width="128"
          height="114"
          rx="6"
          fill="#F4EFE6"
          stroke="#9E562C"
          strokeWidth="1.4"
        />
        <rect x="204" y="58" width="128" height="26" rx="6" fill="#9E562C" />
        <rect x="204" y="76" width="128" height="8" fill="#9E562C" />
        <text x="216" y="75" fontSize="9" fontWeight="600" letterSpacing="0.08em" fill="#FAF6EF">
          API CONTRACT
        </text>
        {[
          { label: "validateSchema()", y: 102 },
          { label: "resolveAuth()", y: 126 },
          { label: "emitEvent()", y: 150 },
        ].map((fn) => (
          <g key={fn.label}>
            <rect
              x="214"
              y={fn.y - 11}
              width="108"
              height="19"
              rx="3"
              fill="#ECE5D8"
            />
            <circle cx="223" cy={fn.y - 1.5} r="2.2" fill="#9E562C" />
            <text x="231" y={fn.y + 1.5} fontSize="8.5" fontWeight="500" fill="#122319">
              {fn.label}
            </text>
          </g>
        ))}
      </g>

      {/* Entity 2: ORDERS (Top Right) */}
      <g className="motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_460ms_both]">
        <rect
          x="394"
          y="24"
          width="126"
          height="88"
          rx="5"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.24"
        />
        <rect x="394" y="24" width="126" height="22" rx="5" fill="#122319" />
        <rect x="394" y="39" width="126" height="7" fill="#122319" />
        <text x="406" y="39" fontSize="8.5" fontWeight="600" letterSpacing="0.08em" fill="#FAF6EF">
          ORDERS
        </text>
        <text x="406" y="63" fontSize="8.5" fontWeight="600" fill="#9E562C">PK</text>
        <text x="426" y="63" fontSize="8.5" fill="#122319">order_id</text>
        <line x1="404" y1="71" x2="510" y2="71" stroke="#122319" strokeOpacity="0.1" />
        <text x="406" y="85" fontSize="8.5" fill="#455248">user_id</text>
        <text x="508" y="85" textAnchor="end" fontSize="8" fill="#6B755E">FK</text>
        <line x1="404" y1="93" x2="510" y2="93" stroke="#122319" strokeOpacity="0.1" />
        <text x="406" y="105" fontSize="8.5" fill="#455248">status</text>
        <text x="508" y="105" textAnchor="end" fontSize="8" fill="#455248">indexed</text>
      </g>

      {/* Entity 3: AUDIT LOG (Bottom Right) */}
      <g className="motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_580ms_both]">
        <rect
          x="394"
          y="130"
          width="126"
          height="74"
          rx="5"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.2"
        />
        <rect x="394" y="130" width="126" height="22" rx="5" fill="#6B755E" />
        <rect x="394" y="145" width="126" height="7" fill="#6B755E" />
        <text x="406" y="145" fontSize="8.5" fontWeight="600" letterSpacing="0.08em" fill="#FAF6EF">
          AUDIT_LOG
        </text>
        <text x="406" y="169" fontSize="8.5" fill="#122319">event_type</text>
        <line x1="404" y1="177" x2="510" y2="177" stroke="#122319" strokeOpacity="0.1" />
        <text x="406" y="192" fontSize="8.5" fill="#455248">created_at</text>
        <text x="508" y="192" textAnchor="end" fontSize="8" fill="#455248">ts</text>
      </g>
    </svg>
  );
}

/**
 * Role 4: Business Process Analyst — BPMN Swimlane Workflow Illustration
 */
function BusinessProcessIllustration() {
  return (
    <svg
      viewBox="0 0 540 230"
      className="h-auto w-full select-none"
      role="img"
      aria-label="BPMN swimlane workflow illustration showing Team Operations and Automation lanes, decision gateway, and streamlined end-to-end flow"
    >
      <defs>
        <marker
          id="bpmnArrow"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 7 4 L 1 7 z" fill="#122319" fillOpacity="0.5" />
        </marker>
        <marker
          id="bpmnArrowAccent"
          viewBox="0 0 8 8"
          refX="6"
          refY="4"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 1 L 7 4 L 1 7 z" fill="#9E562C" />
        </marker>
      </defs>

      {/* Swimlane Container */}
      <g className="motion-safe:animate-[needs-fade_380ms_cubic-bezier(0.22,1,0.36,1)_both]">
        <rect
          x="16"
          y="20"
          width="508"
          height="190"
          rx="6"
          fill="#F4EFE6"
          stroke="#122319"
          strokeOpacity="0.18"
        />
        {/* Horizontal lane divider */}
        <line
          x1="16"
          y1="115"
          x2="524"
          y2="115"
          stroke="#122319"
          strokeOpacity="0.14"
          strokeDasharray="4 3"
        />
        {/* Left vertical lane header divider */}
        <line
          x1="44"
          y1="20"
          x2="44"
          y2="210"
          stroke="#122319"
          strokeOpacity="0.14"
        />
        {/* Rotated Lane Labels */}
        <text
          x="33"
          y="68"
          textAnchor="middle"
          fontSize="8"
          fontWeight="600"
          letterSpacing="0.12em"
          fill="#455248"
          transform="rotate(-90 33 68)"
        >
          TEAM OPS
        </text>
        <text
          x="33"
          y="163"
          textAnchor="middle"
          fontSize="8"
          fontWeight="600"
          letterSpacing="0.12em"
          fill="#9E562C"
          transform="rotate(-90 33 163)"
        >
          AUTOMATED
        </text>
      </g>

      {/* Flow Connectors */}
      <g fill="none" strokeWidth="1.5">
        {/* Start -> Intake */}
        <path
          d="M 86 68 L 116 68"
          stroke="#122319"
          strokeOpacity="0.45"
          markerEnd="url(#bpmnArrow)"
          strokeDasharray="40"
          style={{ "--stroke-len": 40 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_320ms_cubic-bezier(0.22,1,0.36,1)_160ms_both]"
        />
        {/* Intake -> Gateway */}
        <path
          d="M 206 68 L 236 68"
          stroke="#122319"
          strokeOpacity="0.45"
          markerEnd="url(#bpmnArrow)"
          strokeDasharray="40"
          style={{ "--stroke-len": 40 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_320ms_cubic-bezier(0.22,1,0.36,1)_280ms_both]"
        />
        {/* Gateway -> Top Lane Approve */}
        <path
          d="M 278 68 L 316 68"
          stroke="#122319"
          strokeOpacity="0.35"
          strokeDasharray="44"
          markerEnd="url(#bpmnArrow)"
          style={{ "--stroke-len": 44 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_340ms_cubic-bezier(0.22,1,0.36,1)_400ms_both]"
        />
        {/* Gateway -> Bottom Lane Auto-Route (Accent) */}
        <path
          d="M 258 88 L 258 162 L 298 162"
          stroke="#9E562C"
          markerEnd="url(#bpmnArrowAccent)"
          strokeDasharray="120"
          style={{ "--stroke-len": 120 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_460ms_cubic-bezier(0.22,1,0.36,1)_420ms_both]"
        />
        {/* Approve -> End */}
        <path
          d="M 412 68 L 484 68 L 484 142"
          stroke="#122319"
          strokeOpacity="0.35"
          markerEnd="url(#bpmnArrow)"
          strokeDasharray="160"
          style={{ "--stroke-len": 160 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_460ms_cubic-bezier(0.22,1,0.36,1)_560ms_both]"
        />
        {/* Auto-Route -> End (Accent) */}
        <path
          d="M 426 162 L 464 162"
          stroke="#9E562C"
          markerEnd="url(#bpmnArrowAccent)"
          strokeDasharray="48"
          style={{ "--stroke-len": 48 } as React.CSSProperties}
          className="motion-safe:animate-[needs-stroke_360ms_cubic-bezier(0.22,1,0.36,1)_620ms_both]"
        />
      </g>

      {/* BPMN Start Event */}
      <g className="motion-safe:animate-[needs-fade_360ms_cubic-bezier(0.22,1,0.36,1)_100ms_both]">
        <circle cx="74" cy="68" r="12" fill="#ECE5D8" stroke="#122319" strokeWidth="1.5" />
        <polygon points="71,63 79,68 71,73" fill="#122319" />
      </g>

      {/* Task 1: Request Intake */}
      <g className="motion-safe:animate-[needs-fade_380ms_cubic-bezier(0.22,1,0.36,1)_220ms_both]">
        <rect
          x="120"
          y="48"
          width="86"
          height="40"
          rx="6"
          fill="#ECE5D8"
          stroke="#122319"
          strokeOpacity="0.24"
        />
        <text x="163" y="65" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#122319">
          Request
        </text>
        <text x="163" y="77" textAnchor="middle" fontSize="8" fill="#455248">
          Intake
        </text>
      </g>

      {/* Exclusive Gateway Diamond */}
      <g className="motion-safe:animate-[needs-fade_380ms_cubic-bezier(0.22,1,0.36,1)_340ms_both]">
        <polygon
          points="258,48 278,68 258,88 238,68"
          fill="#F4EFE6"
          stroke="#9E562C"
          strokeWidth="1.6"
        />
        <path
          d="M 253 63 L 263 73 M 263 63 L 253 73"
          stroke="#9E562C"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>

      {/* Top Lane Task: Manual Exception Review */}
      <g className="motion-safe:animate-[needs-fade_400ms_cubic-bezier(0.22,1,0.36,1)_460ms_both]">
        <rect
          x="320"
          y="48"
          width="92"
          height="40"
          rx="6"
          fill="#ECE5D8"
          stroke="#122319"
          strokeOpacity="0.2"
        />
        <text x="366" y="65" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#122319">
          Edge Case
        </text>
        <text x="366" y="77" textAnchor="middle" fontSize="8" fill="#455248">
          Manual sign-off
        </text>
      </g>

      {/* Bottom Lane Task: Automated Sync (Walnut Highlight) */}
      <g className="motion-safe:animate-[needs-fade_420ms_cubic-bezier(0.22,1,0.36,1)_520ms_both]">
        <rect
          x="302"
          y="140"
          width="124"
          height="44"
          rx="6"
          fill="#122319"
        />
        <circle cx="316" cy="154" r="3" fill="#9E562C" />
        <text x="326" y="158" fontSize="9.5" fontWeight="600" fill="#FAF6EF">
          Auto-Route
        </text>
        <text x="316" y="173" fontSize="8" fill="#FAF6EF" fillOpacity="0.72">
          Validate · Sync · Notify
        </text>
      </g>

      {/* BPMN End Event (Bold Double Ring) */}
      <g className="motion-safe:animate-[needs-fade_400ms_cubic-bezier(0.22,1,0.36,1)_680ms_both]">
        <circle cx="484" cy="162" r="14" fill="#ECE5D8" stroke="#122319" strokeWidth="2.6" />
        <path
          d="M 479 162 L 482.5 165.5 L 489.5 158.5"
          fill="none"
          stroke="#9E562C"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function OfferRoleIllustration({ roleId }: IllustrationProps) {
  switch (roleId) {
    case "art-director":
      return <ArtDirectionIllustration />;
    case "system-analyst":
      return <SystemArchitectureIllustration />;
    case "business-process":
      return <BusinessProcessIllustration />;
    case "fullstack-ai":
    default:
      return <AgileSprintIllustration />;
  }
}
