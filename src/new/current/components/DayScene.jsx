import React, { useImperativeHandle, useRef } from "react";
import landPicture from "../../../assets/action-words/day-land.webp";
import whiteClouds from "../../../assets/action-words/day-clouds-white.webp";
import pinkClouds from "../../../assets/action-words/day-clouds-pink.webp";
import stars from "../../../assets/action-words/day-stars.webp";

/* =========================================================
   DAILY RHYTHM – the picture beside the times

   One picture for the whole day. The sky is a long strip that
   rolls with the times: its colour, its clouds and its stars.
   The sun and the moon travel over the mountains, and the light
   on the mountains changes with the day.

   DayReel.jsx calls scene.current.paint(...) for every step of
   the film, so nothing has to be drawn again by React.
   The styles (ds- classes) are in DayReel.css.
========================================================= */

const DAY = 1440;
const TILE = 720; // height of one piece of clouds or stars on the screen

const wrap = (value, size) => ((value % size) + size) % size;
const between = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));

// the colour of the sky: [hour, red, green, blue]
const SKY = [
  [0, 20, 30, 84], [4.2, 26, 38, 98], [5, 118, 88, 160], [5.7, 228, 140, 150], [6.6, 243, 172, 92], [8, 242, 180, 74],
  [11, 240, 186, 84], [11.8, 214, 208, 176], [12.4, 92, 166, 228], [13, 66, 148, 224], [15.3, 78, 152, 222],
  [16.2, 176, 140, 196], [17, 206, 112, 164], [18, 178, 84, 152], [18.8, 104, 58, 134], [19.6, 32, 42, 106], [24, 20, 30, 84],
];

const skyAt = (minutes) => {
  const hour = wrap(minutes, DAY) / 60;
  const next = SKY.findIndex((item) => item[0] > hour);
  const [a, b] = [SKY[next - 1], SKY[next]];
  const part = (hour - a[0]) / (b[0] - a[0]);
  return `rgb(${[1, 2, 3].map((i) => Math.round(a[i] + (b[i] - a[i]) * part)).join()})`;
};

// the light on the mountains: night, morning, afternoon, evening
const LIGHTS = [[5, 1], [11.9, 2], [15.9, 3], [18.9, 0]]; // [hour, the new light]

const lightAt = (hour) => {
  const now = [...LIGHTS].reverse().find(([from]) => hour >= from - 0.5) || LIGHTS[3];
  const before = (now[1] + 3) % 4;
  return { now: now[1], before, part: hour < 4.5 ? 1 : between(hour, now[0] - 0.5, now[0] + 0.6) };
};

const SUNRISE = 5.5;
const SUNSET = 18.75;

const DayScene = React.forwardRef(function DayScene({ name }, ref) {
  const box = useRef(null);
  const sky = useRef(null);
  const rolls = useRef([]);
  const lands = useRef([]);
  const sun = useRef(null);
  const moon = useRef(null);

  useImperativeHandle(ref, () => ({
    // total: minutes, size: height of one hour, arrow: where "now" stands
    paint(total, size, arrow) {
      if (!box.current) return;
      const width = box.current.clientWidth;
      const height = box.current.clientHeight;
      const hour = wrap(total, DAY) / 60;

      // the strip of the sky
      const stops = Array.from({ length: 13 }, (_, i) => skyAt(total + (((i / 12) * height - arrow) / size) * 60));
      sky.current.style.backgroundImage = `linear-gradient(180deg, ${stops.join()})`;
      const night = 1 - between(hour, 4.3, 5.4) + between(hour, 18.7, 19.7);
      const pink = between(hour, 4.6, 5.3) * (1 - between(hour, 6, 7)) + between(hour, 15.6, 16.6) * (1 - between(hour, 18.6, 19.5));
      const white = between(hour, 6, 7) * (1 - between(hour, 15.6, 16.6));
      const roll = `translate3d(0, ${(-wrap((total / 60) * size - arrow, TILE)).toFixed(1)}px, 0)`;
      [night, pink, white].forEach((seen, i) => {
        rolls.current[i].style.transform = roll;
        rolls.current[i].style.opacity = seen.toFixed(3);
      });

      // the mountains
      const light = lightAt(hour);
      lands.current.forEach((land, i) => {
        land.style.opacity = i === light.before ? (light.part < 1 ? 1 : 0) : i === light.now ? light.part.toFixed(3) : 0;
        land.style.zIndex = i === light.now ? 1 : 0;
      });

      // the sun from 5:30 am to 6:45 pm, the moon from then on
      const radius = Math.min(34, Math.max(15, width * 0.13));
      const land = lands.current[0].offsetHeight;
      const low = height - land * 0.48;
      const high = Math.min(low - radius * 2, arrow + radius + 10);
      const nightLength = 24 - SUNSET + SUNRISE;
      const ways = [
        [sun.current, (hour - SUNRISE) / (SUNSET - SUNRISE)],
        [moon.current, wrap(hour - SUNSET, 24) / nightLength],
      ];
      ways.forEach(([disc, way]) => {
        const up = way > 0 && way < 1;
        disc.style.visibility = up ? "visible" : "hidden";
        if (!up) return;
        const x = width * (0.14 + 0.72 * way);
        const y = low - (low - high) * Math.sin(Math.PI * way) ** 0.7;
        disc.style.transform = `translate3d(${(x - radius).toFixed(1)}px, ${(y - radius).toFixed(1)}px, 0)`;
        disc.style.width = `${2 * radius}px`;
      });
    },
  }));

  return (
    <div ref={box} className="ds-scene" aria-hidden="true">
      <div ref={sky} className="ds-sky" />
      {[stars, pinkClouds, whiteClouds].map((picture, i) => (
        <div
          key={picture}
          ref={(element) => {
            rolls.current[i] = element;
          }}
          className="ds-roll"
          style={{ backgroundImage: `url(${picture})`, height: `calc(100% + ${TILE}px)` }}
        />
      ))}
      <div ref={sun} className="ds-sun" />
      <div ref={moon} className="ds-moon">
        <svg viewBox="0 0 100 100">
          <path d="M62 4A48 48 0 1 1 8 70 42 42 0 0 0 62 4Z" />
        </svg>
      </div>
      <div className="ds-land">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            ref={(element) => {
              lands.current[i] = element;
            }}
            style={{ backgroundImage: `url(${landPicture})`, backgroundPosition: `${(i / 3) * 100}% 0` }}
          />
        ))}
      </div>
      <b className="ds-name">{name}</b>
    </div>
  );
});

export default DayScene;