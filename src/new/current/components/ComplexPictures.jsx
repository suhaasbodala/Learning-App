import React from "react";
import { PictureActivity } from "./PictureDescription";
import COMPLEX_PICTURES from "./complexPicturesData";

/* =========================================================
   COMPLEX PICTURES  (Speech Therapy)

   Big scenes with many things. Works the same as Picture
   Description.
   Pictures:  src/assets/action-words/scene-….jpg
   Questions: complexPicturesData.js
========================================================= */

const pictureFiles = require.context(
  "../../../assets/action-words",
  false,
  /scene-.*\.(png|jpe?g|webp)$/i
);

const FILES = {};
pictureFiles.keys().forEach((key) => {
  const value = pictureFiles(key);
  FILES[key.replace("./", "")] = value.default || value;
});

const PICTURES = COMPLEX_PICTURES.filter((picture) => FILES[picture.file]).map((picture) => ({
  id: picture.file,
  title: picture.title,
  src: FILES[picture.file],
  questions: picture.questions,
  cardTitle: "",
  cardQuestions: picture.cardQuestions || [],
}));

export default function ComplexPictures({ onBack }) {
  return (
    <PictureActivity
      title="Complex Pictures"
      pictures={PICTURES}
      folder="src/assets/action-words"
      onBack={onBack}
    />
  );
}