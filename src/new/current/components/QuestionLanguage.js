import { useEffect } from "react";
import { useLanguage } from "./appLanguage";
import { changeQuestion } from "./questionText";

/* =========================================================
   Shows the questions of Maths, EVS and Planner in the language of
   the Home page button, on every page of the new app (NewApp.jsx).

   The pages write their questions as before. This part looks at
   the texts on the screen and changes only those that fit a line
   in questionRules.js. All other texts are never touched.
   Robotics and Fun Activities are left out.
========================================================= */

const LEAVE = ".robotics-root, .fun-root, .fun-page, .qpp-page, .ap-box, .ls-box, .home-switches, input, textarea, script, style, svg";

export default function QuestionLanguage() {
  const { language } = useLanguage();

  useEffect(() => {
    const root = document.querySelector(".kid-app");
    if (!root) return undefined;

    const written = new WeakMap(); // text node -> the text of the page
    const shown = new WeakMap(); // text node -> the text put here
    const changed = new Set(); // to give everything back at the end

    const original = (node) => {
      // the page wrote a new text into this node
      if (!written.has(node) || node.data !== shown.get(node)) {
        written.set(node, node.data);
        shown.delete(node);
      }
      return written.get(node);
    };

    const put = (node, text) => {
      if (node.data !== text) node.data = text;
      shown.set(node, text);
      changed.add(node);
    };

    const giveBack = (node) => {
      if (shown.has(node) && node.data === shown.get(node)) node.data = written.get(node);
      shown.delete(node);
      changed.delete(node);
    };

    // one element whose content is only text (React makes a node for every part)
    const look = (element) => {
      const nodes = [...element.childNodes];
      if (!nodes.length || nodes.length > 14 || nodes.some((node) => node.nodeType !== 3)) return;
      if (element.closest(LEAVE)) return;
      const result = changeQuestion(nodes.map(original).join(""), language);
      if (result === null) nodes.forEach(giveBack);
      else nodes.forEach((node, i) => put(node, i === 0 ? result : ""));
    };

    const lookInside = (node) => {
      if (node.nodeType === 3) {
        if (node.parentElement) look(node.parentElement);
        return;
      }
      if (node.nodeType !== 1) return;
      const parents = new Set();
      const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) parents.add(walker.currentNode.parentElement);
      parents.forEach((parent) => look(parent));
    };

    const observer = new MutationObserver((records) => {
      const places = new Set();
      records.forEach((record) => {
        if (record.type === "characterData") {
          // changed by this part itself
          if (record.target.data === shown.get(record.target)) return;
          places.add(record.target);
        } else {
          record.addedNodes.forEach((node) => places.add(node));
          if (record.removedNodes.length) places.add(record.target.firstChild || record.target);
        }
      });
      places.forEach((place) => place.isConnected && lookInside(place));
    });

    lookInside(root);
    observer.observe(root, { childList: true, characterData: true, subtree: true });

    return () => {
      observer.disconnect();
      [...changed].forEach(giveBack);
    };
  }, [language]);

  return null;
}