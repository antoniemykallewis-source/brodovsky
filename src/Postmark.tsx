/** The mark on the stack of property postcards. Drawn on a 100-unit circle. */
export function Postmark() {
  return (
    <svg className="postmark" viewBox="0 0 104 104" fill="none" aria-hidden="true">
      <defs>
        <path id="city-arc" d="M14 52a38 38 0 1 1 76 0" />
        <path id="state-arc" d="M8 52a44 44 0 0 0 88 0" />
      </defs>
      <g stroke="currentColor">
        <circle cx="52" cy="52" r="50" strokeWidth="2.1" />
        <circle cx="52" cy="52" r="33.8" strokeWidth="1.1" />
        <path d="M22 60h60M22 57h60M24 53h8m8 0h24m8 0h8M23 58l5-5 4 5m40-1 4-4 6 6M40 57l6-4 6 4 6-4 6 4M25 64h54m-48 4h42M39 72h26" />
        <path strokeWidth="2.9" d="M32 62V35h7v27m26 0V35h7v27" />
        <path
          strokeWidth="1.45"
          d="M31 33h9M32 39h7l-7 7h7l-7-7m0 14 7-7-7 0 7 7m25-20h9M65 39h7l-7 7h7l-7-7m0 14 7-7h-7l7 7"
        />
      </g>
      <g fill="currentColor" fontSize="11" fontWeight="580" letterSpacing="2.1">
        <text textAnchor="middle">
          <textPath href="#city-arc" startOffset="50%">
            SACRAMENTO
          </textPath>
        </text>
        <text textAnchor="middle">
          <textPath href="#state-arc" startOffset="50%">
            CALIFORNIA
          </textPath>
        </text>
        <circle cx="10" cy="55" r="2.15" />
        <circle cx="94" cy="55" r="2.15" />
      </g>
    </svg>
  )
}
