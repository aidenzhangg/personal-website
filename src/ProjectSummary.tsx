import './ProjectSummary.css'

const summaries: Record<string, string> = {
  'Computer Vision Food Recognition & Nutritional Analysis': 'Built a webcam nutrition app that identifies food with a fine-tuned YOLO model and reads nutrition facts aloud. Across five food categories, the detector reached 98% mAP50 on held-out validation and averaged 27.5 FPS.',
  'ROS 2 Behaviour Tree Telemetry Reporter - WARG': 'Pilots can see which autonomy step a drone is running through compact state IDs sent over MAVROS and MAVLink. Simulation testing confirmed four mission states in Mission Planner, with updates on state changes and periodic retransmission.',
  'Multi-Drone Deconfliction - WARG': 'Built a module that checks WARG drones\' planned flight paths and reports every place two come closer than a minimum separation distance. Sweep and prune made it over 100× faster than brute force at 1,500 path segments (24 ms vs 2.7 s) with identical results, verified by 20 unit tests and 200 random scenarios, and it was merged into WARG\'s autonomy codebase.',
  'Emergency Abort System - WARG': 'A ground-station ABORT command interrupts the drone mission and requests LAND through a behaviour-tree check and MAVROS. Bench tests confirmed command reception and transition to AbortLand, but did not demonstrate a completed landing.',
  'Recall - AI Study Assistant Chrome Extension': 'Recall turns notes and PDFs into four question types, flashcards and practice papers, with progressive AI hints that keep me solving problems myself, plus a focus timer and website blocker. The React/TypeScript extension, Supabase/PostgreSQL data layer and Java Spring Boot backend are covered by 96 automated tests (60 Node and 36 JUnit); its server-side AI gateway limits usage to 200 requests per user per day, while an in-browser MediaPipe check classifies four attention states from 478 face landmarks.',
  'Autonomous Robot Navigation & LiDAR Mapping - WATonomous': 'Built a simulated robot navigation system using LiDAR maps, A* routes, and Pure Pursuit steering to avoid static obstacles. Our three-person team integrated the ROS 2 pipeline and inspected its navigation in Foxglove.',
  'IMU Exercise Band': 'A wearable Arduino band streams limb angle and heart rate to a React web app at 20 Hz over USB serial. The app counts reps at 85% of a calibrated range, flags short reps, and keeps cardio in the heart-rate zone for the University of Waterloo CCCARE exercise program.',
  'Bedside Patient Monitoring System': 'Live heart-rate readings appear on an OLED while an Arduino samples optical pulse and movement sensors with signal filtering. The prototype clears invalid BPM readings when a finger is removed or a sensor fails.',
}

export function ProjectSummary({ title }: { title: string }) {
  const summary = summaries[title]
  if (!summary) return null
  return <section className="project-overview" aria-label="Project overview"><h2>Overview</h2><p>{summary}</p></section>
}
