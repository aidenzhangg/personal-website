import './BedsideReport.css'
import './MotorControllerReport.css'

const base = '/projects/motor-controller'

const status = [
  { name: 'Working on the board', role: 'Forward, reverse and stop commands over USB serial, with a faster spin at higher duty. 20 kHz PWM confirmed on a logic analyzer' },
  { name: 'Automated checks', role: 'GitHub Actions builds the firmware and runs unit tests and a simulated board on every push' },
  { name: 'In progress', role: 'The encoder wires are in place. Checking its readings and measuring the counts per turn come next' },
  { name: 'Next', role: 'Tune PI speed control on the real motor, then compare it with open loop while lifting a known mass' },
]

const parts = [
  { name: 'Board', role: 'Raspberry Pi Pico 2 (RP2350), programmed in C with the Pico SDK' },
  { name: 'Motor driver', role: 'TB6612FNG H-bridge' },
  { name: 'Motor', role: 'N20 6 V gear motor with a Hall quadrature encoder' },
  { name: 'Power', role: '4 AA batteries for the motor only. The Pico runs from USB, and the grounds are joined' },
]

function Photo({ file, alt, caption, width, height }: { file: string; alt: string; caption: string; width: number; height: number }) {
  return <figure className="project-media-figure"><a href={`${base}/${file}`} target="_blank" rel="noreferrer" aria-label={`Open image: ${caption}`}><img src={`${base}/${file}`} alt={alt} width={width} height={height} loading="lazy"/></a><figcaption>{caption}</figcaption></figure>
}

export function MotorControllerReport() {
  return <section className="telemetry-report motor-report" aria-label="DC motor controller project report">
    <section className="project-photo-section project-media-section" aria-label="Motor controller media">
      <h2>The hardware</h2>
      <Photo file="full-setup.jpg" alt="Raspberry Pi Pico 2 and a red TB6612FNG motor driver on a breadboard, wired to a small gear motor with an encoder and a holder with four AA batteries" caption="The full setup with the encoder wires added: Pico 2 and motor driver on the breadboard, N20 motor on the right, and a separate battery supply" width={1430} height={1430}/>
      <h2>Checking the PWM signal</h2>
      <Photo file="pwm-20khz.png" alt="PulseView logic analyzer capture of a square wave that repeats every 50 microseconds and is high for half of each cycle" caption="Logic analyzer capture at 50% duty. Each cycle takes 50 µs, which is 20 kHz" width={991} height={235}/>
    </section>

    <section className="telemetry-validation"><h2>Where it stands</h2><dl className="bedside-parts motor-table">{status.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.role}</dd></div>)}</dl></section>
    <section className="telemetry-validation"><h2>Parts</h2><dl className="bedside-parts motor-table">{parts.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.role}</dd></div>)}</dl></section>

    <section className="telemetry-validation"><h2>How it will hold a speed</h2><ol className="telemetry-flow">
      <li>A target speed is sent over USB serial</li><li>The encoder counts how far the motor shaft has turned</li><li>1,000 times a second, the firmware compares the measured speed with the target</li><li>A PI controller works out how much power to add or remove</li><li>The PWM output changes and the motor driver applies it to the motor</li>
    </ol></section>

    <section className="telemetry-validation"><h2>Finding out why the motor would not spin</h2><p>The motor stayed still the first time I sent it a command. Connecting the batteries straight to the motor also failed, which ruled out the code and the driver. The motor then moved on a single AA cell, and it ran from the full battery holder once the wires were joined directly. That left the taped joins on the motor's very thin wires. Wedging each wire into the breadboard hole beside a jumper pin fixed it without soldering.</p></section>
  </section>
}
