// Drawing of the real N20 motor: encoder board, silver can, brass gearbox and output shaft.
// The angle is clockwise in degrees as seen from the shaft end, with 0 pointing up.
type Props = { angle: number; grams: number }

const CY = 112 // height of the shaft
const SPOOL = 78 // spool radius
const FLAG = 84 // tape flag length
const BAG_Y = 236
const rad = (degrees: number) => degrees * Math.PI / 180
const MARKS = [60, 120, 180, 240, 300]

function Load({ x, grams, angle }: { x: number } & Props) {
  const coins = grams / 22 * 5 // the real load was five quarters
  return <g>
    <line className="md-thread" x1={x} y1={CY} x2={x} y2={BAG_Y} strokeDashoffset={rad(angle) * SPOOL}/>
    <path className="md-bag" d={`M${x} ${BAG_Y} L${x + 25} ${BAG_Y + 18} V${BAG_Y + 66} H${x - 25} V${BAG_Y + 18} Z`}/>
    {Array.from({ length: coins }, (_, i) => <rect key={i} className="md-coin" x={x - 18} y={BAG_Y + 59 - i * 4.2} width="36" height="3.4" rx="1.5"/>)}
    <text className="md-grams" x={x + 32} y={BAG_Y + 48}>{grams} g</text>
  </g>
}

export function MotorSide({ angle, grams }: Props) {
  const tip = CY - FLAG * Math.cos(rad(angle))
  const flagInFront = Math.sin(rad(angle)) < 0
  const flag = <rect className={flagInFront ? 'md-flag' : 'md-flag md-flag-back'} x="372" y={Math.min(CY, tip)} width="44" height={Math.max(3, Math.abs(tip - CY))}/>
  // Lines around something round: only the near half can be seen.
  const near = (offset: number) => Math.sin(rad(angle + offset)) < 0
  const height = (offset: number, radius: number) => CY - radius * Math.cos(rad(angle + offset))
  return <svg className="md-side" viewBox="0 0 480 312" role="img" aria-label={`Side view of the gear motor: encoder, motor, gearbox and output shaft, ${grams ? `with a spool lifting ${grams} grams` : 'with a tape flag on the shaft'}`}>
    <defs>
      <linearGradient id="md-steel" x2="0" y2="1"><stop offset="0" stopColor="#6d7276"/><stop offset=".22" stopColor="#f3f5f6"/><stop offset=".5" stopColor="#b4b9bd"/><stop offset="1" stopColor="#4b4f53"/></linearGradient>
      <linearGradient id="md-brass" x2="0" y2="1"><stop offset="0" stopColor="#a9822c"/><stop offset=".25" stopColor="#f5da85"/><stop offset=".6" stopColor="#c89d3f"/><stop offset="1" stopColor="#7a5a1b"/></linearGradient>
      <linearGradient id="md-paper" x2="0" y2="1"><stop offset="0" stopColor="#a39a93"/><stop offset=".4" stopColor="#f6f1ea"/><stop offset="1" stopColor="#8b827b"/></linearGradient>
    </defs>
    {['#e5484d', '#e8e8e8', '#f0c93a', '#35a56b', '#3f78d8', '#111'].map((color, i) => <path key={color} d={`M0 ${22 + i * 5} C30 ${24 + i * 5} 34 ${62 + i * 5} 62 ${62 + i * 5}`} fill="none" stroke={color} strokeWidth="3.4"/>)}
    <rect x="58" y="56" width="20" height="38" rx="2" fill="#ece7dc"/>
    <rect x="50" y="98" width="28" height="42" rx="4" fill="#26262a" stroke="#55555c"/>
    <rect x="78" y="50" width="9" height="124" rx="1.5" fill="#1f6b45" stroke="#3d9a69"/>
    <rect x="87" y="66" width="10" height="92" fill="#e9e5dd"/>
    <rect x="97" y="62" width="132" height="100" rx="7" fill="url(#md-steel)"/>
    <path d="M108 62V162M218 62V162" stroke="#5c6165" strokeWidth="1.5"/>
    <rect x="240" y="76" width="50" height="72" fill="#2a2115"/>
    <rect x="244" y={CY - 32} width="20" height="64" fill="url(#md-brass)"/>
    <rect x="268" y={CY - 25} width="18" height="50" fill="url(#md-steel)"/>
    {Array.from({ length: 18 }, (_, i) => i * 20).filter(near).map(o => <path key={o} d={`M268 ${height(o, 25)}H286`} stroke="#33373a" strokeWidth="1.8"/>)}
    <path d="M238 70H292M238 154H292" stroke="#c89d3f" strokeWidth="7"/>
    <rect x="229" y="60" width="11" height="104" rx="1.5" fill="url(#md-brass)" stroke="#6d5118"/>
    <rect x="290" y="60" width="11" height="104" rx="1.5" fill="url(#md-brass)" stroke="#6d5118"/>
    <rect x="301" y={CY - 17} width="9" height="34" rx="2" fill="url(#md-brass)"/>
    {!grams && !flagInFront && flag}
    <rect x="310" y={CY - 12} width="122" height="24" rx="3" fill="url(#md-steel)"/>
    {!grams && flagInFront && flag}
    {grams > 0 && <g>
      <rect x="350" y={CY - SPOOL} width="62" height={SPOOL * 2} rx="3" fill="url(#md-paper)"/>
      {MARKS.filter(near).map(o => <path key={o} d={`M350 ${height(o, SPOOL)}H412`} stroke="#8d837b" strokeWidth="2"/>)}
      {near(0) && <path d={`M350 ${height(0, SPOOL)}H412`} stroke="#e5384f" strokeWidth="7"/>}
      <Load x={381} grams={grams} angle={angle}/>
    </g>}
    <g className="md-labels">
      <path d="M82 176V203M163 164V203M265 166V203"/>{!grams && <path d="M340 126V203"/>}
      <text x="74" y="219">Encoder</text><text x="163" y="219">Motor</text><text x="257" y="219">Gearbox</text>{!grams && <text x="350" y="219">Output shaft</text>}
    </g>
  </svg>
}

export function MotorFront({ angle, grams }: Props) {
  return <svg className="md-front" viewBox="0 0 220 312" role="img" aria-label="The same motor seen from the end of its shaft">
    <rect x="50" y="62" width="120" height="100" rx="8" fill="#d3ab4c" stroke="#7a5a1b" strokeWidth="2"/>
    {[70, 150].map(x => <g key={x}><circle cx={x} cy={CY} r="9" fill="#a7abae" stroke="#55595c"/><path d={`M${x - 6} ${CY}h12`} stroke="#44484b" strokeWidth="2.5"/></g>)}
    <circle cx="110" cy={CY} r="21" fill="#f0d27a" stroke="#8a6a24"/>
    <g transform={`rotate(${(angle % 360).toFixed(1)} 110 ${CY})`}>
      {grams > 0 && <g>
        <circle cx="110" cy={CY} r={SPOOL} fill="#ebe4da" stroke="#9b9189" strokeWidth="2"/>
        {[62, 46, 30].map(r => <circle key={r} cx="110" cy={CY} r={r} fill="none" stroke="#c4bab0" strokeWidth="1.5"/>)}
        {MARKS.map(o => <path key={o} d={`M110 ${CY - SPOOL}V${CY - SPOOL + 13}`} stroke="#8d837b" strokeWidth="2" transform={`rotate(${o} 110 ${CY})`}/>)}
        <path d={`M110 ${CY - 18}V${CY - SPOOL}`} stroke="#e5384f" strokeWidth="7"/>
      </g>}
      {!grams && <rect className="md-flag" x="106" y={CY - FLAG} width="8" height={FLAG}/>}
      <path d={`M101 ${CY - 8.5} A12 12 0 1 0 119 ${CY - 8.5} Z`} fill="#c9ced1" stroke="#4b4f53" strokeWidth="1.5"/>
    </g>
    {grams > 0 && <Load x={110 - SPOOL} grams={grams} angle={angle}/>}
    <text className="md-view-name" x="110" y="18" textAnchor="middle">Facing the shaft</text>
  </svg>
}
