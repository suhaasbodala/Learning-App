import { useEffect, useLayoutEffect, useRef, useState } from "react";
import "./MatchingGame.css";

import dress from "../assets/dress.png";
import tshirt from "../assets/tshirt.png";
import sweater from "../assets/sweater.png";
import hoodie from "../assets/hoodie.png";
import scarf from "../assets/scarf.png";
import cap from "../assets/cap.png";
import gloves from "../assets/gloves.png";
import boots from "../assets/boots.png";

const clothingItems = [
  { name: "Dress", image: dress },
  { name: "T-Shirt", image: tshirt },
  { name: "Sweater", image: sweater },
  { name: "Hoodie", image: hoodie },
  { name: "Scarf", image: scarf },
  { name: "Cap", image: cap },
  { name: "Gloves", image: gloves },
  { name: "Boots", image: boots },
];

function shuffleArray(array) {
  return [...array].sort(() => Math.random() - 0.5);
}

function MatchingGame({ onBack }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [matches, setMatches] = useState({});
  const [wrongName, setWrongName] = useState(null);
  const [shuffledNames, setShuffledNames] = useState(() =>
    shuffleArray(clothingItems.map((item) => item.name))
  );

  // Matching lines are measured from the real dot positions,
  // so they stay correct on every screen size and orientation.
  const worksheetRef = useRef(null);
  const leftDotRefs = useRef({});
  const rightDotRefs = useRef({});
  const [lines, setLines] = useState([]);
  const [layoutTick, setLayoutTick] = useState(0);

  useEffect(() => {
    const worksheet = worksheetRef.current;
    if (!worksheet) return undefined;

    const update = () => setLayoutTick((value) => value + 1);
    window.addEventListener("resize", update);

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(update);
      observer.observe(worksheet);
    }

    return () => {
      window.removeEventListener("resize", update);
      if (observer) observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const worksheet = worksheetRef.current;
    if (!worksheet) return;

    const box = worksheet.getBoundingClientRect();
    const centre = (element) => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.left + rect.width / 2 - box.left,
        y: rect.top + rect.height / 2 - box.top,
      };
    };

    setLines(
      Object.keys(matches)
        .map((imageName) => {
          const leftDot = leftDotRefs.current[imageName];
          const rightDot = rightDotRefs.current[matches[imageName]];
          if (!leftDot || !rightDot) return null;

          const start = centre(leftDot);
          const end = centre(rightDot);
          return { key: imageName, x1: start.x, y1: start.y, x2: end.x, y2: end.y };
        })
        .filter(Boolean)
    );
  }, [matches, shuffledNames, layoutTick]);

  const resetGame = () => {
    setSelectedImage(null);
    setMatches({});
    setWrongName(null);
    setShuffledNames(
      shuffleArray(clothingItems.map((item) => item.name))
    );
  };

  const handleImageClick = (name) => {
    if (matches[name]) return;

    setSelectedImage(name);
    setWrongName(null);
  };

  const handleNameClick = (name) => {
    if (!selectedImage) return;

    // Don't allow already matched words
    if (Object.values(matches).includes(name)) return;

    if (selectedImage === name) {
      setMatches((previous) => ({
        ...previous,
        [selectedImage]: name,
      }));

      setSelectedImage(null);
      setWrongName(null);
    } else {
      setWrongName(name);

      setTimeout(() => {
        setWrongName(null);
      }, 700);
    }
  };

  const allMatched = Object.keys(matches).length === clothingItems.length;

  return (
    <div className="matching-game">

      <h1>Match the Clothes</h1>

      <p className="instruction">
        Click a picture and then click its matching word.
      </p>

      {allMatched && (
        <div className="success-message">
          🎉 Excellent! You matched all the clothes!
        </div>
      )}

      <div className="worksheet" ref={worksheetRef}>

        {/* SVG FOR MATCHING LINES */}
        <svg className="matching-lines">

          {lines.map((line) => (
            <line
              key={line.key}
              x1={line.x1}
              y1={line.y1}
              x2={line.x2}
              y2={line.y2}
              className="match-line"
            />
          ))}

        </svg>

        {/* LEFT SIDE - CLOTHING IMAGES */}
        <div className="image-column">

          {clothingItems.map((item) => (
            <div
              key={item.name}
              className={`image-card
                ${selectedImage === item.name ? "selected" : ""}
                ${matches[item.name] ? "matched" : ""}
              `}
              onClick={() => handleImageClick(item.name)}
            >
              <img src={item.image} alt={item.name} />

              <span
                className="left-dot"
                ref={(element) => {
                  leftDotRefs.current[item.name] = element;
                }}
              ></span>
            </div>
          ))}

        </div>

        {/* RIGHT SIDE - WORDS */}
        <div className="name-column">

          {shuffledNames.map((name) => {

            const alreadyMatched = Object.values(matches).includes(name);

            return (
              <div
                key={name}
                className={`name-card
                  ${alreadyMatched ? "matched" : ""}
                  ${wrongName === name ? "wrong" : ""}
                `}
                onClick={() => handleNameClick(name)}
              >
                <span
                  className="right-dot"
                  ref={(element) => {
                    rightDotRefs.current[name] = element;
                  }}
                ></span>

                {name}
              </div>
            );
          })}

        </div>

      </div>

      <div className="game-buttons">

  <button
    className="matching-back-button"
    onClick={onBack}
  >
    ← BACK
  </button>

  <button
    className="reset-button"
    onClick={resetGame}
  >
    🔄 RESET GAME
  </button>

</div>

    </div>
  );
}

export default MatchingGame;