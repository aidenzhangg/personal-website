import './BedsideReport.css'
import './MotorControllerReport.css'

const base = '/projects/motor-controller'

const status = [
  { name: 'Speed control', role: 'Working with no load. In test runs at 30, 60, 120 and 180 RPM, the average speed was within 0.2 RPM of the target' },
  { name: 'Encoder', role: '1,441 counts per turn of the output shaft, measured by counting 13 turns in a slow-motion video' },
  { name: 'Top speed', role: '313 RPM at full power with no load, on four AA batteries' },
  { name: 'Speed reading', role: 'Jumps by about 1.0 RPM with the 20 ms window, compared with 15.4 RPM using a 1 ms window, measured at about 49 RPM' },
  { name: 'Loop timing', role: 'Runs every 1 ms, varying by about 0.1 µs. The control code takes 1.65 µs, or about 12 µs with logging on, measured with the motor not turning' },
  { name: 'Load test', role: 'In progress. With fixed power, the motor slowed from about 121 to 97.5 RPM while lifting about 22 g, a drop of about 20%. The same lift with the controller is next' },
  { name: 'Motor drive', role: 'Forward, reverse and stop over USB serial, with the 20 kHz PWM confirmed on a logic analyzer' },
  { name: 'Automated checks', role: 'GitHub Actions builds the firmware and runs unit tests and a simulated board on every push' },
  { name: 'Next', role: 'Lift the same bag with the controller, repeat the timing check with the motor turning, then add position control' },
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
      <h2>Speed control demo</h2>
      <figure className="project-media-figure">
        <video controls muted loop playsInline preload="none" width={1280} height={720} poster={`${base}/speed-control-poster.jpg`} aria-label="The motor turning a small tape flag at 30 RPM twice, then at 120 RPM"><source src={`${base}/speed-control-demo.mp4`} type="video/mp4"/>Your browser does not support this video. <a href={`${base}/speed-control-demo.mp4`}>Open the demo clip</a></video>
        <figcaption>The tuned controller running the motor at 30 RPM twice, then at 120 RPM. The tape flag shows the shaft turning</figcaption>
      </figure>
      <h2>Tuning on the real motor</h2>
      <Photo file="speed-tuning.png" alt="Two graphs of motor speed against time for steps to 30 and 120 RPM. The tuned controller reaches each target sooner than the starting gains, and does not overshoot at 30 RPM" caption="Measured speed before and after tuning, with no load. The 30 RPM graph shows the worse of two runs with the starting gains" width={1430} height={559}/>
      <h2>Top speed test</h2>
      <figure className="project-media-figure">
        <video controls muted loop playsInline preload="none" width={1280} height={720} poster={`${base}/speed-sweep-poster.jpg`} aria-label="The motor turning a tape flag faster and faster as its power is raised in steps"><source src={`${base}/speed-sweep-demo.mp4`} type="video/mp4"/>Your browser does not support this video. <a href={`${base}/speed-sweep-demo.mp4`}>Open the top speed clip</a></video>
        <figcaption>Fixed power raised in steps up to 100%, with no speed control. With no load, the motor reached 313 RPM</figcaption>
      </figure>
      <p className="motor-result-note">I wanted to know what the motor can do before asking a controller to manage it. This test uses fixed power only: each level is held for a moment, the encoder measures the speed once it settles, and then the power goes up a step. It gave me the top speed, and it also showed how much power a given speed needs. About 41% was enough for 120 RPM that day, which gave me a starting point for the fixed-power lift below.</p>
      <h2>First lift, without speed control</h2>
      <Photo file="first-lift.png" alt="Graph of motor speed against time. The speed reaches about 121 RPM, falls to 23 RPM when the thread goes tight, then stays near 97 RPM" caption="Fixed 38.5% power, lifting five Canadian quarters: about 22 g, not counting the thread and the small plastic bag" width={1200} height={624}/>
      <p className="motor-result-note">The motor reached about 121 RPM while the thread was loose. When the thread went tight, the speed dropped to 23 RPM and then settled at 97.5 RPM, about 20% slower, for the rest of the lift. The power was fixed, so nothing made up for the extra work. A PI controller should notice that error and add power until the speed is back on target, and that is the next test. This is one early run with only about 0.2 s at full speed before the load, so I will repeat it.</p>
      <h2>The hardware</h2>
      <Photo file="full-setup.jpg" alt="Raspberry Pi Pico 2 and a red TB6612FNG motor driver on a breadboard, wired to a small gear motor with an encoder and a holder with four AA batteries" caption="The full setup: Pico 2 and motor driver on the breadboard, N20 motor on the right, and a separate battery supply" width={1430} height={1430}/>
      <h2>Checking the loop timing</h2>
      <Photo file="pulseview-loop-timing.png" alt="PulseView window showing a short pulse on channel D0 once every millisecond" caption="PulseView recording of the timing pin with logging on. Each pulse is one run of the control code, 1 ms apart" width={997} height={316}/>
      <p className="motor-result-note">Speed is distance divided by time, so the controller is only right if its loop runs on time. If a run came late, the motor would have turned further than expected, and the code would think it had sped up. I wanted to measure that instead of assuming it.</p>
      <p className="motor-result-note">The firmware sets a spare pin high when the control code starts and low when it finishes. A logic analyzer on that pin records every change, so the gap between pulses is the loop period and the width of a pulse is how long the code takes. Over about 2,000 runs, the period stayed within about 0.1 µs of 1 ms. The code takes 1.65 µs, or about 12 µs with logging on, which is around 1% of the time available.</p>
      <p className="motor-result-note">The first recording was misleading. With the motor stopped, the code skips the PI calculation and finishes in 0.67 µs, so I measured again with the controller running at almost no power. The motor was still not turning, so the next step is to repeat this with encoder pulses coming in.</p>
      <h2>Checking the PWM signal</h2>
      <Photo file="pwm-20khz.png" alt="PulseView logic analyzer capture of a square wave that repeats every 50 microseconds and is high for half of each cycle" caption="Logic analyzer capture at 50% duty. Each cycle takes 50 µs, which is 20 kHz" width={991} height={235}/>
      <p className="motor-result-note">The Pico controls the motor's power by switching it on and off very quickly. The longer it stays on in each cycle, the more power the motor gets. I chose 20 kHz because it is around the limit of human hearing, so the motor does not whine. This recording shows that the pin really does switch at that rate.</p>
    </section>

    <section className="telemetry-validation"><h2>Where it stands</h2><dl className="bedside-parts motor-table">{status.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.role}</dd></div>)}</dl></section>
    <section className="telemetry-validation"><h2>Parts</h2><dl className="bedside-parts motor-table">{parts.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.role}</dd></div>)}</dl></section>

    <section className="telemetry-validation"><h2>How it holds a speed</h2><ol className="telemetry-flow">
      <li>A target speed is sent over USB serial</li><li>The encoder counts how far the motor shaft has turned</li><li>1,000 times a second, the firmware compares the measured speed with the target</li><li>A PI controller works out how much power to add or remove</li><li>The PWM output changes and the motor driver applies it to the motor</li>
    </ol></section>

    <section className="telemetry-validation"><h2>Choosing the settings from data</h2><p>The firmware works out speed by counting encoder pulses over a short window. On one recording at about 49 RPM, a 20 ms window halved the jumpiness of a 10 ms window, from 1.9 to 1.0 RPM, for about 5 ms of extra delay, so I use 20 ms. I then compared four pairs of PI gains over 19 short runs. Weaker gains sometimes left the motor stuck at the start of a 30 RPM run, and it overshot once it broke free. The pair I kept started cleanly five times out of five, and it cut the 2% settling time at 120 RPM from 0.85 s to 0.31 s.</p></section>

    <section className="telemetry-validation"><h2>Finding out why the motor would not spin</h2><p>The motor stayed still the first time I sent it a command. Connecting the batteries straight to the motor also failed, which ruled out the code and the driver. The motor then moved on a single AA cell, and it ran from the full battery holder once the wires were joined directly. That left the taped joins on the motor's very thin wires. Wedging each wire into the breadboard hole beside a jumper pin fixed it without soldering.</p></section>

    <section className="telemetry-validation"><h2>Building the load test</h2><p>To give the motor real work, I rolled paper around its shaft to make a spool about 24 mm across, taped the motor to the edge of a desk, and tied on a thread with a small bag of quarters. Most of the early tries failed. The thread slid off the spool or slipped, and some runs that looked steady had not lifted anything. Checking the power as well as the speed made that clear: a controller that holds 120 RPM without using extra power is not lifting a load.</p><p>The other problem was the wiring. Sometimes the speed read zero, which could mean the motor had stopped or the encoder had lost power. The firmware counts invalid encoder signals, and the encoder board has a small green light, so together they showed which one had failed. Reseating the loose wires brought it back.</p></section>
  </section>
}
