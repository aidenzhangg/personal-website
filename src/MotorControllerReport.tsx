import { MotorDemo } from './MotorDemo'
import './BedsideReport.css'
import './MotorControllerReport.css'

const base = '/projects/motor-controller'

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
      <h2>Try the controller</h2>
      <figure className="project-media-figure"><MotorDemo/><figcaption>A browser simulation, not a recording. The motor is drawn from my real one, and the thread never runs out so the lift can keep going. It uses the same PI math as the firmware on a simulated motor fitted to my no-load recordings. The effect of the weight is an estimate from one real lift with fixed power, and the real lift with speed control is still to come</figcaption></figure>
      <h2>Tuning on the real motor</h2>
      <Photo file="speed-tuning.png" alt="Two graphs of motor speed against time for steps to 30 and 120 RPM. The tuned controller reaches each target sooner than the starting gains, and does not overshoot at 30 RPM" caption="Measured speed before and after tuning, with no load. The 30 RPM graph shows the worse of two runs with the starting gains" width={1430} height={559}/>
      <p className="motor-result-note">Each graph shows the motor starting from rest and being asked for one speed. A good controller gets there quickly, does not go far past the target, and then stays there. The starting gains were too gentle, so the motor took a while to reach 120 RPM. At 30 RPM the motor needs very little power, so friction can hold it still at first. The power builds up until it breaks free, and then it jumps past the target. Stronger gains fixed both problems in my runs.</p>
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
      <p className="motor-result-note">The Pico cannot power a motor from its own pins, so it only sends low-power control signals. The TB6612FNG driver takes those signals and switches the battery power to the motor. Two pins set the direction and a third carries the PWM signal that sets the power. The batteries feed only the motor and the Pico runs from USB, but all the grounds are joined so the signals share the same reference. Everything is on a breadboard with no soldering.</p>
      <h2>Checking the loop timing</h2>
      <Photo file="pulseview-loop-timing.png" alt="PulseView window showing a short pulse on channel D0 once every millisecond" caption="PulseView recording of the timing pin with logging on. Each pulse is one run of the control code, 1 ms apart" width={997} height={316}/>
      <p className="motor-result-note">Speed is distance divided by time, so the controller is only right if its loop runs on time. If a run came late, the motor would have turned further than expected, and the code would think it had sped up. I wanted to measure that instead of assuming it.</p>
      <p className="motor-result-note">The firmware sets a spare pin high when the control code starts and low when it finishes. A logic analyzer on that pin records every change, so the gap between pulses is the loop period and the width of a pulse is how long the code takes. Over about 2,000 runs, the period stayed within about 0.1 µs of 1 ms. The code takes 1.65 µs, or about 12 µs with logging on, which is around 1% of the time available.</p>
      <p className="motor-result-note">The first recording was misleading. With the motor stopped, the code skips the PI calculation and finishes in 0.67 µs, so I measured again with the controller running at almost no power. The motor was still not turning, so the next step is to repeat this with encoder pulses coming in.</p>
      <h2>Checking the PWM signal</h2>
      <Photo file="pwm-20khz.png" alt="PulseView logic analyzer capture of a square wave that repeats every 50 microseconds and is high for half of each cycle" caption="Logic analyzer capture at 50% duty. Each cycle takes 50 µs, which is 20 kHz" width={991} height={235}/>
      <p className="motor-result-note">The Pico controls the motor's power by switching it on and off very quickly. The longer it stays on in each cycle, the more power the motor gets. I chose 20 kHz because it is around the limit of human hearing, so the motor does not whine. This recording shows that the pin really does switch at that rate.</p>
    </section>

    <section className="telemetry-validation"><h2>Where it stands</h2><p>Speed control works with no load. In test runs at 30, 60, 120 and 180 RPM, the average speed was within 0.2 RPM of the target. The motor runs forward, reverse and stop from USB serial commands, and the encoder gives 1,441 counts per turn of the output shaft, which I measured by counting 13 turns in a slow-motion video. GitHub Actions builds the firmware and runs the unit tests and a simulated board on every push.</p><p>The load test is still in progress. Next I will lift the same bag with the controller, repeat the timing check with the motor turning, and then add position control.</p></section>
    <section className="telemetry-validation"><h2>Parts</h2><dl className="bedside-parts motor-table">{parts.map(item => <div key={item.name}><dt>{item.name}</dt><dd>{item.role}</dd></div>)}</dl></section>

    <section className="telemetry-validation"><h2>How it holds a speed</h2><p>It works like cruise control in a car. I send a target speed over USB, and a hardware timer starts the control code every millisecond. Each time, the code reads how far the motor has turned, works out its speed, compares that with the target and changes the power.</p><p>If the motor slows down, the code sees the gap and adds power. If it runs too fast, the code takes power away. Because this happens 1,000 times a second, the changes are small and the speed stays smooth.</p></section>

    <section className="telemetry-validation"><h2>Reading the encoder</h2><p>The encoder on the back of the motor has two sensors that switch on and off slightly out of step. Which one changes first shows the direction, and counting the changes shows how far the motor has turned. The firmware runs a short interrupt on every change of either signal, which gives 1,441 counts for each turn of the output shaft.</p><p>Only some changes are possible from one moment to the next. If both signals appear to change at once, a step was missed, so the firmware records an error instead of guessing. That error count later helped me find loose wires.</p></section>

    <section className="telemetry-validation"><h2>Inside the PI controller</h2><p>The controller adds two parts together. The proportional part depends on how far off the speed is right now, so a bigger error gets a bigger push. On its own it would settle slightly below the target, because it needs some error to produce any power. The integral part adds up the error over time, so it keeps pushing until the error is gone.</p><p>The integral can cause trouble too. If the motor is already at full power and still too slow, the total would keep growing and then push the motor past the target later. The firmware stops adding to it while the power is at its limit. The code also supports a derivative part, but it is turned off because the measurements have not shown a need for it.</p></section>

    <section className="telemetry-validation"><h2>Keeping the loop on time</h2><p>The control code has to finish well within its millisecond, so it never waits for anything. Sending text over USB can take an unpredictable amount of time, so the loop does not print. It puts each sample in a queue, and the main program sends them when it has time. If the queue ever fills up, the sample is dropped and counted, and the motor control carries on.</p><p>The firmware also watches for problems. If it pushes hard for half a second and the motor does not move, or moves the wrong way, it cuts the power. That covers a jammed shaft or an unplugged encoder. I have checked this in the automated tests, but not yet on the real motor.</p></section>

    <section className="telemetry-validation"><h2>Testing without the motor</h2><p>The control code is kept separate from the hardware code, so the same C files can also run on a computer against a simulated motor. The tests cover the encoder decoding, the controller limits, serial commands and fault handling. They run on GitHub with every push. The simulated motor is only for finding bugs, and every result on this page comes from the real one, apart from the interactive demo.</p></section>

    <section className="telemetry-validation"><h2>Choosing the settings from data</h2><p>The firmware works out speed by counting encoder pulses over a short window. On one recording at about 49 RPM, a 20 ms window halved the jumpiness of a 10 ms window, from 1.9 to 1.0 RPM, for about 5 ms of extra delay, so I use 20 ms. I then compared four pairs of PI gains over 19 short runs. Weaker gains sometimes left the motor stuck at the start of a 30 RPM run, and it overshot once it broke free. The pair I kept started cleanly five times out of five, and it cut the 2% settling time at 120 RPM from 0.85 s to 0.31 s.</p></section>

    <section className="telemetry-validation"><h2>Finding out why the motor would not spin</h2><p>The motor stayed still the first time I sent it a command. Connecting the batteries straight to the motor also failed, which ruled out the code and the driver. The motor then moved on a single AA cell, and it ran from the full battery holder once the wires were joined directly. That left the taped joins on the motor's very thin wires. Wedging each wire into the breadboard hole beside a jumper pin fixed it without soldering.</p></section>

    <section className="telemetry-validation"><h2>Building the load test</h2><p>To give the motor real work, I rolled paper around its shaft to make a spool about 24 mm across, taped the motor to the edge of a desk, and tied on a thread with a small bag of quarters. Most of the early tries failed. The thread slid off the spool or slipped, and some runs that looked steady had not lifted anything. Checking the power as well as the speed made that clear: a controller that holds 120 RPM without using extra power is not lifting a load.</p><p>The other problem was the wiring. Sometimes the speed read zero, which could mean the motor had stopped or the encoder had lost power. The firmware counts invalid encoder signals, and the encoder board has a small green light, so together they showed which one had failed. Reseating the loose wires brought it back.</p></section>
  </section>
}
