// An original elevation of Sacramento's vertical-lift Tower Bridge.
// The trusses, counterweights and boat share one view timeline (catalog.css).
function Tower({ x }: { x: number }) {
  return (
    <g transform={'translate(' + x + ', 0)'}>
      <path fill="var(--bank)" d="M-15 29h30v114h-30z" />
      <path className="weight" fill="currentColor" opacity=".32" d="M-10 48h20v13h-20z" />
      <path strokeWidth="2" d="M-11 61h22l-22 26h22l-22-26m0 27 22 25h-22l22-25" />
      <path strokeWidth="1.5" d="M-12 61V37h24v24M-3 38v23m6 0V38M-13 27h26M0 26V14" />
      <g fill="currentColor" strokeWidth=".8">
        <path d="M-16 140V27l2-5h5l2 5v113zm23 0V27l2-5h5l2 5v113zM-7 33V28h14v5z" />
        <path d="M-21 140h42v6l-3 4v18h-36v-18l-3-4z" />
      </g>
      <path
        stroke="var(--bank)"
        opacity=".64"
        d="M-13 27v108M10 27v108M-20 145h40m-37 4h34m-29 3v13m5-13v13"
      />
      <path strokeWidth="2" d="M-23 168h46" />
    </g>
  )
}
function Truss({ x, count }: { x: number; count: number }) {
  return (
    <g transform={'translate(' + x + ', 117)'} strokeWidth="1.65">
      <path d={'M0 0h' + 20 * count + 'v22H0Z'} fill="var(--bank)" />
      {Array.from({ length: count }, (_, i) => (
        <path key={i} transform={'translate(' + 20 * i + ', 0)'} d="M0 0l20 18V0L0 18z" />
      ))}
      <path d={'M0 19h' + 20 * count} strokeWidth="5" />
    </g>
  )
}

export function River() {
  return (
    <svg
      className="river"
      viewBox="0 0 820 214"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g stroke="none" fill="currentColor">
        <path opacity=".1" d="M0 151h820v63H0z" />
        <path
          opacity=".12"
          d="M0 152v-21h68v-15h19v4h9v10h12V94h4v-7h30v43h32v-11h40v19h60V90h35V65h14v-8h27v52h6v-21h20v18h27V83h10v-7h31v61h16V99h26v35h38v-10h26v15h45v-21h54v13h75V82h40v40h18V69h22V59h10v94z"
        />
        <path
          opacity=".18"
          d="M0 153v-13h28v-6h65v9h61v-28h14V86h35v24h5V66l19-16h19v70h11v-20h28v20h8v-5h48v23h23V90h9v-9l29 13v23h22v-17h33v41h55v-8h56v5h43v-10h39v6h56v-30h32v25h20v-15h16V94h46v59z"
        />
        <path
          opacity=".36"
          d="M0 145q18-23 35-6 8-19 24-6 18-12 30 7 14-17 31-5 13-11 30 3 28-18 60 0 16-15 32-6 25-22 51 7 18-24 48-6 19-4 24 6 18-16 39 0 20-12 35 0l54 15H0zm705 9 9-15q9-13 21-2 16-23 34-8 9-13 26-6 14-13 25 0v31z"
        />
      </g>
      <g opacity=".36">
        <path d="M214 84h26m-26-6h26m-26 12h26m-26 6h26m-26 6h26m-26 6h26m-26 6h26M318 73v31m7-31v31m7-31v31m7-31v31M731 89h26m-26 6h26m-26 6h26" />
        <path d="M248 163h135m-199 8h45m37 13h114m28-12h58m-8 5h56m-40 4h25m-56 9h24m56-23h36m65-8h35m14 15h67m-50 6h41m14 14h91m-75-11h51M15 170h96m93 24h47m12 6h63m48 3h18m158-4h68m-117 7h87M18 154h728" />
      </g>
      <path
        strokeWidth="2"
        d="M0 150l96-4 128-4 118-4m405 0 73 1m-718 8v13m121-17v22m124-28v26m454-25v20"
      />
      <path strokeWidth="3" d="M0 154l94-4 124-4 128-4m399 0 75 1" />
      <Truss x={354} count={6} />
      <Truss x={706} count={6} />
      <path d="M346 136l8-19m-4 20 5-13" strokeWidth="2" />
      <g className="span">
        <Truss x={500} count={9} />
        <path d="M578 116v-10h24v10m-27-10h30m-18 1v7m6-7v7" strokeWidth="2" />
      </g>
      <Tower x={490} />
      <Tower x={690} />
      <g transform="translate(598 182)">
        <g className="sail">
          <path strokeWidth="1.65" d="M0-5v-50M-15-6 0-54 14-6" />
          <path fill="white" d="M-13-9h12v-38Q-12-33-13-9ZM2-49v40h12Q14-26 2-49Z" />
          <path fill="currentColor" d="M1-55h11l-11 4zM-17-6h34l-7 8H-9z" />
          <path strokeWidth="1.5" d="M-26 2h50m-39 4H6m-5 4h12" />
        </g>
      </g>
    </svg>
  )
}
