"use strict";
// Arriving from a card on the demo page: that card's colour covers the screen for a moment and then lifts away
// (themes.css draws it), so the jump from the card to the portal looks like one movement.
// Loaded in <head>, before the page paints.
(() => {
  let colour = null;
  try { colour = sessionStorage.getItem("liwa-enter"); sessionStorage.removeItem("liwa-enter"); } catch (e) { /* storage blocked */ }
  if (!colour || !/^#[0-9a-f]{6}$/i.test(colour)) return;
  const root = document.documentElement;
  root.style.setProperty("--enter", colour);
  root.classList.add("entering");
  setTimeout(() => root.classList.remove("entering"), 1300);
})();
