// =====================================================================
// CENTRAL VIDEO LIST – one "Watch Video" per topic.
//
// Two ways to add a video:
//   file: 'videos/<name>.mp4'  – a video file in public/robotics-assets/videos/
//   url:  a YouTube link (or its 11-letter ID)
// poster: optional thumbnail picture for the card.
// If both are empty, the card shows "Video coming soon!".
// =====================================================================

export const videos = {
  battery: { title: 'How a battery works', file: 'videos/battery.mp4', poster: 'videos/battery-poster.jpg', url: '' },
  polarity: { title: 'Battery polarity (+ and −)', file: 'videos/polarity.mp4', poster: 'videos/polarity-poster.jpg', url: '' },
  wire: { title: 'How wires carry electricity', file: 'videos/wire.mp4', poster: 'videos/wire-poster.jpg', url: '' },
  led: { title: 'How an LED glows', file: 'videos/led.mp4', poster: 'videos/led-poster.jpg', url: '' },
  resistor: { title: 'What a resistor does', file: 'videos/resistor.mp4', poster: 'videos/resistor-poster.jpg', url: '' },
  switch: { title: 'Switch – open and closed', file: 'videos/switch.mp4', poster: 'videos/switch-poster.jpg', url: '' },
  'simple-led': { title: 'Make a simple LED circuit', file: 'videos/simple-led.mp4', poster: 'videos/simple-led-poster.jpg', url: '' },
  series: { title: 'Series connection – one single path', file: 'videos/series.mp4', poster: 'videos/series-poster.jpg', url: '' },
  parallel: { title: 'Parallel connection', file: 'videos/parallel.mp4', poster: 'videos/parallel-poster.jpg', url: '' },
};
