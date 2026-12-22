import React from "react";
import { Heart, MessagesSquare, Flag, CircleHelp, Ghost } from "lucide-react";
const ink = "#1a1420";
export function StatusIcon({ id }) {
  const Icon = {
    New: Heart,
    Contacted: MessagesSquare,
    "Good response": Flag,
    Unsure: CircleHelp,
    "No response": Ghost,
    Rejected: Flag,
  }[id];
  return (
    <Icon
      className="status-icon"
      aria-hidden="true"
      size={15}
      strokeWidth={2.4}
      fill={Icon === Flag || Icon === Heart ? "currentColor" : "none"}
    />
  );
}
function Flash({ x, y, scale = 1 }) {
  return (
    <path
      transform={"translate(" + x + " " + y + ") scale(" + scale + ")"}
      d="M0-11Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-11"
      fill={ink}
      strokeWidth="1.6"
    />
  );
}
function Shades() {
  return (
    <g>
      <path fill={ink} d="M-23-5H23L20 4Q11 11 4 3L2-2H-2L-4 3Q-12 11-20 4Z" />
      <path
        stroke="white"
        strokeWidth="2.3"
        d="M-16 1l3-4m3 5 4-5M10 1l3-4m3 5 3-4"
      />
    </g>
  );
}
function FlagSticker({ red = false }) {
  return (
    <g transform={red ? "rotate(13 60 59)" : "rotate(-13 60 59)"}>
      <path d="M22 15V99" strokeWidth="8" />
      <path d="M22 19V98" stroke="white" strokeWidth="2" />
      <circle cx="22" cy="13" r="6" fill="#fff" />
      <path
        d="M25 24Q44 8 65 21T107 21V76Q88 89 64 76T25 78Z"
        fill={red ? "#ff253d" : "#16d564"}
      />
      <path d="M31 27q11-9 24-5" stroke="white" strokeWidth="3.5" />
      {red ? (
        <g transform="translate(65 46) rotate(13)">
          <path
            d="M-23-10Q-35-14-30-29Q-25-19-15-19M16-18Q29-18 34-30Q36-15 26-9"
            fill={ink}
          />
          <path d="M-18-5l11 3m14 0 11-3" strokeWidth="4.5" />
          <ellipse cx="-11" cy="1" rx="2.7" ry="5" fill={ink} />
          <ellipse cx="11" cy="1" rx="2.7" ry="5" fill={ink} />
          <path d="M-14 10Q-4 14 15 7Q5 32-14 10Z" fill="white" />
        </g>
      ) : (
        <g transform="translate(65 44) rotate(12)">
          <Shades />
          <path d="M-12 11q11 15 25-2M10 8l6 1" strokeWidth="3.7" />
        </g>
      )}
      {red ? (
        <path d="M6 45 0 53l10-2-6 10M89 89l5 11m5-15 9 6" />
      ) : (
        <>
          <Flash x={91} y={95} scale={0.85} />
          <path d="M39 83l-4 9m12-7 2 9" />
        </>
      )}
    </g>
  );
}
function Match() {
  return (
    <g>
      <path
        fill="#ff3878"
        d="M64 102Q-4 69 20 33Q39 11 56 33Q79-2 99 22Q122 53 64 102Z"
      />
      <path d="M24 48q1-17 14-17" stroke="white" strokeWidth="4" />
      <g transform="rotate(-12 60 58)">
        <ellipse cx="47" cy="52" rx="4" ry="9" fill={ink} />
        <path d="M65 52q9-10 16 0M42 66q17 21 34-4M73 60l6 3" strokeWidth="4" />
        <path d="M31 60l3-4m1 6 3-4m41-1 3-4m2 5 3-4" strokeWidth="2.5" />
      </g>
      <Flash x={14} y={18} scale={0.78} />
      <Flash x={99} y={81} />
      <path d="M46 14 42 5m15 11 5-9" />
    </g>
  );
}
function Talking() {
  return (
    <g>
      <path
        d="M17 71C-2 42 12 11 51 11 87 11 98 38 83 60Q72 78 38 76L17 92Z"
        fill="#fff"
        transform="rotate(-9 49 48)"
      />
      <g fill={ink}>
        <circle cx="28" cy="43" r="3.8" />
        <circle cx="43" cy="40" r="3.8" />
        <circle cx="58" cy="37" r="3.8" />
      </g>
      <g transform="rotate(12 76 69)">
        <path
          d="M96 91Q62 107 43 82C26 52 56 36 80 41Q127 48 107 84L114 98Z"
          fill="#398cff"
        />
        <ellipse cx="66" cy="63" rx="3.1" ry="6.2" fill={ink} />
        <ellipse cx="84" cy="63" rx="3.1" ry="6.2" fill={ink} />
        <path d="M60 73Q75 89 91 72" strokeWidth="4" />
      </g>
      <path d="M96 27l9-12m-2 18 11-2" />
    </g>
  );
}
function Maybe() {
  return (
    <g>
      <g transform="rotate(-13 58 62)">
        <path
          d="M45 30C15 32 9 56 20 76Q32 104 64 96C99 89 100 54 78 37Q66 26 45 30Z"
          fill="#ffaf1d"
        />
        <path d="M29 47q4-8 14-10" stroke="white" strokeWidth="4" />
        <ellipse cx="46" cy="57" rx="4" ry="7" fill={ink} />
        <ellipse cx="69" cy="57" rx="4" ry="7" fill={ink} />
        <path
          d="M38 46l13-2m11-2q9-8 17 0M45 76q4-8 11-3t12-3"
          strokeWidth="4"
        />
      </g>
      <path
        d="M73 13Q89-4 104 9Q119 25 102 35L95 40 93 46 82 43Q83 32 93 26C104 18 93 11 83 22Z"
        fill="white"
      />
      <circle cx="87" cy="55" r="5" fill="white" />
      <path d="M10 37l-5-6m14-1-4-11m77 64 10 6m-6-16 10 1" />
    </g>
  );
}
function GhostSticker() {
  return (
    <g>
      <g transform="rotate(12 63 57)">
        <path
          d="M14 91Q29 77 29 46C28 1 97-3 99 44L100 99Q96 102 83 91Q74 109 60 94Q47 107 36 92Q15 100 14 91Z"
          fill="#fff"
        />
        <g fill={ink}>
          <ellipse cx="55" cy="41" rx="5" ry="9" />
          <ellipse cx="79" cy="41" rx="5" ry="9" />
          <ellipse cx="68" cy="60" rx="6" ry="8" />
        </g>
        <path
          d="M41 38q0-7 5-12m-11 42q6-15 13-9t0 16m45-8q-9-15-14-4"
          strokeWidth="3"
        />
      </g>
      <path d="M11 42l11 2m-16 8 13 2m-7 10 9-1" strokeWidth="4" />
      <Flash x={34} y={18} scale={0.75} />
    </g>
  );
}
const art = {
  New: Match,
  Contacted: Talking,
  "Good response": FlagSticker,
  Unsure: Maybe,
  "No response": GhostSticker,
  Rejected: FlagSticker,
};
export function Sticker({ id }) {
  const Drawing = art[id];
  return (
    <svg
      className="sticker"
      aria-hidden="true"
      viewBox="0 0 120 112"
      fill="none"
      stroke={ink}
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Drawing red={id === "Rejected"} />
    </svg>
  );
}
export function Avatar({ index = 0 }) {
  const n = index % 5;
  const colors = ["#ffaad2", "#a0ee7c", "#ffdf57", "#bc9dff", "#87d9ff"];
  return (
    <svg
      aria-hidden="true"
      className="avatar"
      viewBox="0 0 48 48"
      stroke={ink}
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle
        cx="24"
        cy="24"
        r="23"
        fill={colors[n] || colors[0]}
        strokeWidth="1.5"
      />
      {
        [
          <g key="brand" transform="rotate(-12 24 24)">
            <path d="M8 36 39 11m-7 0h7v7M7 29l1 7 7 1" fill="none" />
            <path
              fill="#ff4171"
              d="M24 38C19 34 5 25 11 16Q16 9 24 16Q32 9 37 16C43 26 29 34 24 38Z"
            />
            <path d="M17 21v3m10-2q2-3 4 0M20 27q4 5 8 0" fill="none" />
          </g>,
          <g key="sales" transform="rotate(9 24 24)">
            <circle cx="24" cy="25" r="15" fill="#ffe34e" />
            <path d="M8 18h32l-4 9H27l-3-6-3 6h-9Z" fill={ink} />
            <path d="m14 24 3-4m14 4 3-4" stroke="white" />
            <path d="M20 31q5 5 10-1" fill="none" />
            <path
              d="m34 6 2 5 5 1-5 2-2 5-2-5-5-2 5-1Z"
              fill="white"
              strokeWidth="1.5"
            />
          </g>,
          <g key="content" transform="rotate(-9 24 24)">
            <path d="M9 21h30v12q0 5-5 5H14q-5 0-5-5Z" fill="#fff" />
            <path d="M9 14 38 9l1 7-29 5Z" fill={ink} />
            <path d="m14 19 4-6m6 5 4-6m5 5 4-6" stroke="#fff" />
            <path d="M21 25v9l8-4.5Z" fill="#ff385e" />
          </g>,
          <g key="dev">
            <path d="M24 11v5m-15 7H6v7h3m30-7h3v7h-3" />
            <circle cx="24" cy="10" r="3" fill="#ff729a" />
            <rect x="9" y="15" width="30" height="23" rx="7" fill="white" />
            <rect x="13" y="19" width="22" height="12" rx="5" fill={ink} />
            <path d="m18 23 3 2-3 2m7 0h5" stroke="#abff65" fill="none" />
            <path d="M21 34h6" />
          </g>,
          <g key="web" transform="rotate(-10 24 24)">
            <circle cx="22" cy="22" r="14" fill="#4799fa" />
            <path d="M9 18h26M9 26h26" fill="none" />
            <ellipse cx="22" cy="22" rx="6" ry="14" fill="none" />
            <path d="m24 21 16 9-6 1 4 8-5 2-4-8-5 5Z" fill="#fff" />
          </g>,
        ][n]
      }
    </svg>
  );
}
export function Brand({ type }) {
  const grad = React.useId();
  return (
    <svg aria-hidden="true" className="brand" viewBox="0 0 24 24">
      {type === "Instagram Ads" ? (
        <>
          <defs>
            <linearGradient id={grad} x1=".2" y1="1" x2=".75" y2="0">
              <stop stopColor="#ffb226" />
              <stop offset=".45" stopColor="#fc2059" />
              <stop offset="1" stopColor="#9534e1" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="7" fill={"url(#" + grad + ")"} />
          <g stroke="#fff" fill="none" strokeWidth="2">
            <rect x="4" y="4" width="16" height="16" rx="5" />
            <circle cx="12" cy="12" r="3.7" />
          </g>
          <circle cx="17" cy="7.2" r="1.2" fill="#fff" />
        </>
      ) : type === "WhatsApp" ? (
        <>
          <path
            fill="#12bc5f"
            d="M1 23l1.5-6A11 11 0 1 1 7 22Z"
            fillRule="evenodd"
          />
          <path
            fill="white"
            d="M8 6q-4 2-1 7t9 5q3-1 2-3l-3-1.7-1.8 1.6q-3-1.5-4-4L11 9 9 6Z"
          />
        </>
      ) : type === "Gmail" ? (
        <>
          <path
            d="M3 20V6l9 7 9-7v14"
            fill="none"
            stroke="#e94335"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M3 10v10" stroke="#4385ef" strokeWidth="5" />
          <path d="M21 10v10" stroke="#34a853" strokeWidth="5" />
        </>
      ) : type === "Google Sheets" ? (
        <>
          <rect x="3" y="1" width="18" height="22" rx="3" fill="#14a667" />
          <path
            d="M7 9h10v9H7zm5 0v9m-5-4.5h10"
            stroke="white"
            fill="none"
            strokeWidth="1.5"
          />
        </>
      ) : (
        <text x="1" y="19" fontSize="20" fill="#385dea">
          {type === "Meta Ads" ? "∞" : "#"}
        </text>
      )}
    </svg>
  );
}
