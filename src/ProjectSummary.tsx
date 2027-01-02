import './ProjectSummary.css'

const summaries: Record<string, string> = {
  'Computer Vision Food Recognition & Nutritional Analysis': 'Built a webcam nutrition app that identifies food with a fine-tuned YOLO model and reads nutrition facts aloud. Across five food categories, the detector reached 98% mAP50 on held-out validation and averaged 27.5 FPS. Six people used it in a five-month pilot, including a visually impaired user who used text-to-speech to hear nutrition feedback.',
  'ROS 2 Behaviour Tree Telemetry Reporter - WARG': 'Pilots can see which autonomy step a drone is running through compact state IDs sent over MAVROS and MAVLink. Simulation testing confirmed four mission states in Mission Planner, with updates on state changes and periodic retransmission.',
  'Multi-Drone Deconfliction - WARG': 'Built a module that checks WARG drones\' planned flight paths and reports every place two come closer than a minimum separation distance. Sweep and prune made it over 100× faster than brute force at 1,500 path segments (24 ms vs 2.7 s) with identical results, verified by 20 unit tests and 200 random scenarios, and it was merged into WARG\'s autonomy codebase.',
  'Emergency Abort System - WARG': 'A ground-station ABORT command interrupts the drone mission and requests LAND through a behaviour-tree check and MAVROS. Bench tests confirmed command reception and transition to AbortLand, but did not demonstrate a completed landing.',
  'Recall - AI Study Assistant Chrome Extension': 'Recall is a Chrome side panel that turns your own notes into quizzes, flashcards and practice papers, with an AI tutor that gives hints instead of answers. It searches notes by meaning and by keyword, then a model trained with scikit-learn picks which ones the AI should read, and answers show the notes they used. A focus timer, site blocker and optional webcam check help you stay on task.',
  'Autonomous Robot Navigation & LiDAR Mapping - WATonomous': 'Built a simulated robot navigation system using LiDAR maps, A* routes, and Pure Pursuit steering to avoid static obstacles. Our three-person team integrated the ROS 2 pipeline and tested navigation around six static obstacles in Gazebo.',
  'IMU Exercise Band': 'Our four-person team built a wearable Arduino band that streams limb angle and heart rate to a React web app at 20 Hz over USB serial. I made the React app, which counts reps at 85% of a calibrated range, flags short reps, and keeps cardio in the heart-rate zone for the University of Waterloo CCCARE exercise program.',
  'Closed-Loop DC Motor Controller': 'A motor on fixed power slows down when it has to work harder. This controller measures the motor\'s speed 1,000 times a second and adjusts the power to hold the speed you ask for. It runs C firmware on a Raspberry Pi Pico 2, with an encoder for feedback and a 20 kHz PWM signal driving the motor. I tuned it over 19 runs on the real motor, cutting the time to settle at 120 RPM from 0.85 s to 0.31 s. A logic analyzer shows the control loop running every 1 ms, varying by about 0.1 µs with the motor still. The tuning runs had no load, so the next test is holding speed while lifting a weight.',
  'Bedside Patient Monitoring System': 'Live heart-rate readings appear on an OLED while an Arduino samples optical pulse and movement sensors with signal filtering. The prototype clears invalid BPM readings when a finger is removed or a sensor fails.',
}

export function ProjectSummary({ title }: { title: string }) {
  const summary = summaries[title]
  if (!summary) return null
  return <section className="project-overview" aria-label="Project overview"><h2>Overview</h2><p>{summary}</p></section>
}
