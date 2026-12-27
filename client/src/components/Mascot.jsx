export default function Mascot() {
  return (
    <svg viewBox="0 0 400 340" className="mascot" role="img" aria-label="Smiling gold coin mascot splitting into three coins">
      <ellipse className="m-shadow" cx="200" cy="320" rx="85" ry="9" fill="#000" opacity=".28" />
    
      <g className="mini mini-needs" style={{ "--tx": "-150px", "--ty": "-80px", "--d": "0s" }}>
        <g className="mini-float">
          <circle cx="200" cy="170" r="27" fill="#E5BD72" stroke="#24190e" strokeWidth="5" />
          <text x="200" y="177" textAnchor="middle" className="mini-pct">50%</text>
          <text x="200" y="214" textAnchor="middle" className="mini-lbl">Needs</text>
        </g>
      </g>
      <g className="mini mini-wants" style={{ "--tx": "155px", "--ty": "-110px", "--d": ".25s" }}>
        <g className="mini-float">
          <circle cx="200" cy="170" r="27" fill="#D6A17B" stroke="#24190e" strokeWidth="5" />
          <text x="200" y="177" textAnchor="middle" className="mini-pct">30%</text>
          <text x="200" y="214" textAnchor="middle" className="mini-lbl">Wants</text>
        </g>
      </g>
      <g className="mini mini-save" style={{ "--tx": "-155px", "--ty": "80px", "--d": ".5s" }}>
        <g className="mini-float">
          <circle cx="200" cy="170" r="27" fill="#A9C28D" stroke="#24190e" strokeWidth="5" />
          <text x="200" y="177" textAnchor="middle" className="mini-pct">20%</text>
          <text x="200" y="214" textAnchor="middle" className="mini-lbl">Savings</text>
        </g>
      </g>
    
      <g className="buddy">
        <rect x="163" y="248" width="26" height="40" rx="11" fill="#E2B94F" stroke="#24190e" strokeWidth="5" />
        <rect x="211" y="248" width="26" height="40" rx="11" fill="#E2B94F" stroke="#24190e" strokeWidth="5" />
        <ellipse cx="172" cy="292" rx="22" ry="10" fill="#24190e" />
        <ellipse cx="228" cy="292" rx="22" ry="10" fill="#24190e" />
    
        <path d="M112 192 Q86 216 100 242" fill="none" stroke="#24190e" strokeWidth="15" strokeLinecap="round" />
        <path d="M112 192 Q86 216 100 242" fill="none" stroke="#FFD84D" strokeWidth="6" strokeLinecap="round" />
        <circle cx="100" cy="243" r="11" fill="#FFD84D" stroke="#24190e" strokeWidth="5" />
    
        <g className="wave-arm">
          <path d="M288 192 Q322 172 324 136" fill="none" stroke="#24190e" strokeWidth="15" strokeLinecap="round" />
          <path d="M288 192 Q322 172 324 136" fill="none" stroke="#FFD84D" strokeWidth="6" strokeLinecap="round" />
          <circle cx="324" cy="130" r="11" fill="#FFD84D" stroke="#24190e" strokeWidth="5" />
        </g>
    
        <circle cx="200" cy="170" r="90" fill="#FFD84D" stroke="#24190e" strokeWidth="6" />
        <circle cx="200" cy="170" r="74" fill="none" stroke="#E2B94F" strokeWidth="5" />
        <path d="M132 124 A80 80 0 0 1 172 92" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".55" />
        <text x="200" y="128" textAnchor="middle" className="coin-sign">₹</text>
    
        <g className="eyes">
          <ellipse cx="168" cy="162" rx="9" ry="12" fill="#24190e" />
          <ellipse cx="232" cy="162" rx="9" ry="12" fill="#24190e" />
          <circle cx="171" cy="157" r="3.2" fill="#fff" />
          <circle cx="235" cy="157" r="3.2" fill="#fff" />
        </g>
        <ellipse cx="146" cy="190" rx="13" ry="8" fill="#F29C7E" opacity=".65" />
        <ellipse cx="254" cy="190" rx="13" ry="8" fill="#F29C7E" opacity=".65" />
        <path d="M172 190 Q200 232 228 190 Z" fill="#7a2e1d" stroke="#24190e" strokeWidth="5" strokeLinejoin="round" />
        <ellipse cx="200" cy="211" rx="14" ry="7" fill="#F2837A" />
      </g>
    
      <g className="spark s1"><path d="M330 215 l4 -12 l4 12 l12 4 l-12 4 l-4 12 l-4 -12 l-12 -4z" fill="#FFF3B0" /></g>
      <g className="spark s2"><path d="M60 170 l3 -9 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3z" fill="#FFF3B0" /></g>
    </svg>
  );
}
