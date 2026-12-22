import React from "react";
const ink = "#1c1727";
function Face({ x = 60, y = 59, kind = 0 }) {
  return (
    <g
      transform={"translate(" + x + " " + y + ")"}
      stroke={ink}
      fill="none"
      strokeWidth="3.1"
    >
      {kind === 3 ? (
        <path d="M-15 0q4 6 8 0M5 0q4 6 8 0" />
      ) : kind === 4 ? (
        <path d="M-16 -4l7 7m0-7l-7 7M6 -4l7 7m0-7l-7 7" />
      ) : (
        <g fill={ink} stroke="none">
          <ellipse cx="-8" cy="-2" rx="3.2" ry="7" />
          <ellipse cx="8" cy="-2" rx="3.2" ry="7" />
        </g>
      )}
      {kind === 3 ? (
        <ellipse cx="0" cy="11" rx="2.6" ry="3.4" />
      ) : kind === 4 ? (
        <path d="M-7 14q6-9 13 0" />
      ) : (
        <path d="M-14 9q13 16 27 0" />
      )}
    </g>
  );
}
function Shine({ x, y, r = 1 }) {
  return (
    <path
      transform={"translate(" + x + " " + y + ") scale(" + r + ")"}
      d="M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9"
      fill={ink}
      strokeWidth="1.3"
    />
  );
}
export function Sticker({ i }) {
  return (
    <svg
      className="sticker"
      aria-hidden="true"
      viewBox="0 0 120 112"
      fill="none"
      stroke={ink}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {
        [
          <g key="a">
            <g transform="rotate(-13 60 60)">
              <path
                fill="#9460ff"
                d="M59 12 68 32 85 20 84 42 105 39 92 56 110 66 89 73 97 93 76 85 72 105 58 89 43 105 40 84 19 91 27 72 7 63 26 54 14 35 37 40 36 18 52 32Z"
              />
              <Face x={57} y={56} />
            </g>
            <Shine x={18} y={23} />
            <Shine x={94} y={15} r={0.67} />
          </g>,
          <g key="b">
            <path
              strokeDasharray="4 6"
              d="M3 99C40 101 46 73 26 77S27 109 61 84"
            />
            <path fill="#589cfb" d="M10 48 109 15 82 99 55 75 36 88 36 62Z" />
            <path fill="#c7eaff" d="M10 48 109 15 36 62Z" />
            <path fill="#307fe8" d="M36 62 109 15 48 68 36 88Z" />
            <path d="M48 68 55 75M33 29 22 24M44 25l-4-12M90 96l8-21" />
            <g transform="rotate(30 74 64) scale(1)">
              <g transform="translate(74 62) scale(.68)">
                <Face x={0} y={0} />
              </g>
            </g>
          </g>,
          <g key="c">
            <g transform="rotate(12 60 59)">
              <path
                fill="#36cc85"
                d="M42 29C45 5 76 6 79 29 99 17 116 45 96 59 117 74 99 100 79 89 78 113 43 113 42 89 19 99 6 72 24 59 6 46 20 17 42 29Z"
              />
              <circle cx="60" cy="59" r="26" fill="#fff596" />
              <Face y={55} />
            </g>
            <Shine x={17} y={21} r={0.8} />
            <Shine x={100} y={99} r={0.6} />
            <path d="m92 18 5-9m3 16 9-4" />
          </g>,
          <g key="d">
            <g transform="rotate(-11 56 65)">
              <path
                fill="#ffba29"
                d="M31 93C-3 68 18 24 57 27 102 27 115 77 78 94 70 98 57 99 49 98L24 105Z"
              />
              <Face kind={3} x={54} y={61} />
            </g>
            <path
              d="M66 34h10L66 45h10M81 18h13L81 32h13M98 5h15L98 21h15"
              strokeWidth="3.5"
            />
          </g>,
          <g key="e">
            <g transform="rotate(11 60 62)">
              <path
                fill="#ff6473"
                d="M57 100Q1 70 12 41C17 24 39 16 54 34L45 54 59 59 47 76Z"
              />
              <path
                fill="#ff6473"
                d="M64 101 59 78 72 55 57 49 66 32C88 8 119 33 106 61Q97 82 64 101Z"
              />
              <path d="m26 46 8 8m0-8-8 8m53-8 8 8m0-8-8 8M32 67q5-6 11-3m30 0q6-3 10 3M13 26 6 20m15 0-2-10m66 76 10 3m-16 4 4 8" />
            </g>
          </g>,
        ][i]
      }
    </svg>
  );
}
export function Avatar({ index = 0 }) {
  let n = index % 4,
    skin = ["#d99158", "#f7b079", "#c08256", "#edac70"][n],
    hair = "#251d2c";
  return (
    <svg aria-hidden="true" className="avatar" viewBox="0 0 48 48">
      <circle
        cx="24"
        cy="24"
        r="24"
        fill={["#d2c3ff", "#ffd0df", "#ade2fb", "#ffdf93"][n]}
      />
      {n === 1 && <path fill={hair} d="M8 40Q8 6 24 5T40 40Z" />}
      <path
        fill={["#4335a7", "#ed5675", "#055878", "#373336"][n]}
        d="M3 52Q6 35 22 34Q39 34 45 52"
      />
      <rect x="19" y="27" width="10" height="12" rx="5" fill={skin} />
      <g transform="rotate(-6 24 23)">
        <path
          fill={skin}
          d="M13 16Q23 2 35 16v6q7-3 2 5l-2 1q-1 9-11 9t-11-9q-7-6 0-6Z"
        />
        <path
          fill={hair}
          d={
            [
              "M12 23Q5 13 13 11Q14 5 21 7Q27 1 34 8Q43 11 35 24L32 15Q22 21 15 16Z",
              "M11 25Q7 5 24 6T36 26Q31 19 29 13Q23 19 15 19Z",
              "M12 24Q5 21 10 16Q5 10 14 10Q12 4 21 6Q25 1 30 6Q39 4 37 12Q43 15 35 24L32 17Q24 20 16 16Z",
              "M13 25Q4 6 25 6Q42 7 35 25L32 16L15 16Z",
            ][n]
          }
        />
        {n === 0 || n === 3 ? (
          <path
            fill={hair}
            d="M13 23Q15 29 19 28Q24 26 29 28Q34 29 35 23Q35 37 24 37T13 23"
          />
        ) : null}
        <g fill={hair}>
          <circle cx="19" cy="23" r="1.4" />
          <circle cx="29" cy="23" r="1.4" />
        </g>
        <path
          d="M21 30q3 3 6 0"
          fill="none"
          stroke={n === 0 || n === 3 ? "white" : hair}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {n === 2 && (
          <g fill="none" stroke={hair} strokeWidth="1.5">
            <circle cx="18" cy="23" r="5" />
            <circle cx="30" cy="23" r="5" />
          </g>
        )}
      </g>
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
