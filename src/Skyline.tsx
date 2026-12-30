// A custom mask follows the buildings in the actual photograph. Keeping the
// title and skyline on the same artboard also keeps them aligned on phones.
export function Skyline() {
  return (
    <div className="riverfront" aria-hidden="true">
      <picture>
        <source media="(max-width:760px)" srcSet="./photos/sacramento-sm.webp" />
        <img src="./photos/sacramento.webp" alt="" loading="lazy" width="2010" height="996" />
      </picture>
      <svg viewBox="0 0 800 396.42" fill="currentColor" preserveAspectRatio="none">
        <defs>
          <clipPath id="roof-line">
            <path d="M0 0H800V158L719 155V152L713 147H703V145H699V147H690V155L600 154V150H596V146H592V143H573V147H566V154H541V152H534V149H530V147H525V145H517V133L512 131H486L484 135V152H480V137H472L466 146H456L453 151H447V154H404V150H401L398 146V142H386V147L383 150V153H361L358 143H342V145H327L321 147V152L212 151L209 143H172V146H132V153L0 154Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#roof-line)">
          <text x="36" y="157" textLength="728" lengthAdjust="spacingAndGlyphs">
            BRODOVSKY
          </text>
        </g>
      </svg>
    </div>
  )
}
