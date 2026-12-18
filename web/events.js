"use strict";

// The Liwa events, under the demo cards. The section is tall but its picture stays put (position: sticky): scrolling
// moves a long list of names up past an arrow, along a curve, and the picture behind changes to the event at the arrow.
// The photos are openly licensed (Wikimedia Commons), so each one shows who took it and under which licence.
(() => {
  const root = document.getElementById("events");
  if (!root) return;

  const COMMONS = "https://commons.wikimedia.org/wiki/File:", CC = "https://creativecommons.org/";
  const SA4 = ["CC BY-SA 4.0", CC + "licenses/by-sa/4.0/"], SA3 = ["CC BY-SA 3.0", CC + "licenses/by-sa/3.0/"], ZERO = ["CC0", CC + "publicdomain/zero/1.0/"];
  // name, picture, the part of the picture to keep in view, photographer, licence, its page on Commons
  const EVENTS = [
    ["Falcon Race", "events/falcon.jpg", "60% 12%", "Krzysztof Wiśniewski", SA4, "1_rar%C3%B3g.jpg"],
    ["Dune Bashing", "events/dune.jpg", "58% 55%", "Bahnfrend", SA4, "Dune_bashing,_Dubai,_2007_(06).JPG"],
    ["Camel Race", "events/camel.jpg", "40% 80%", "DMPenAd", SA4, "Liwa_International_Festival.jpg"],
    ["Moreeb Car Race", "events/hill.jpg", "45% 55%", "DMPenAd", SA4, "Liwa_Sports_Club_Car_Sand_Race_in_Liwa_International_Festival_2022.jpg"],
    ["Freestyle Motocross", "events/motocross.jpg", "50% 45%", "Carlos Delgado", SA3, "Maikel_Melero_-_Exhibici%C3%B3n_Freestyle_GP_Cami%C3%B3n_de_Espa%C3%B1a_2013_-_01.jpg"],
    ["Liwa Drift", "events/drift.jpg", "55% 50%", "Duniti", SA4, "Drifting_car_close_to_public.jpg"],
    ["Burnout Challenge", "events/burnout.jpg", "60% 70%", "Duniti", SA4, "Jdm_car_drifting.jpg"],
    ["Drone Show", "events/drones.jpg", "50% 50%", "Pangalau", SA4, "Brunei_Fireworks_%26_Drone_Light_Show_2024_67.jpg"],
    ["Heritage Village", "events/heritage.jpg", "86% 40%", "Liwa Sports Club", ZERO, "A1_Two_Emirati_women.jpg"],
  ];
  const LAST = EVENTS.length - 1;
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  const pics = EVENTS.map(([, , at]) => { const i = el("img", { alt: "" }); i.style.objectPosition = at; return i; });
  const rows = EVENTS.map(([name], i) => el("li", { onclick: () => scrollTo({ top: topOf(i), behavior: still.matches ? "auto" : "smooth" }) }, name));
  const credit = el("p", { class: "ev-credit" });
  const list = el("ol", { class: "ev-list" }, ...rows);
  const title = el("h2", {}, "Our Events");
  const stage = el("div", { class: "ev-stage" },
    el("div", { class: "ev-pics", "aria-hidden": "true" }, ...pics),
    title, list,
    el("span", { class: "ev-arrow", "aria-hidden": "true" }, "→"),
    credit, el("a", { class: "ev-cta", href: "#login" }, "Try the demo ", el("span", { "aria-hidden": "true" }, "→")));
  root.append(stage);
  root.style.setProperty("--n", LAST);

  const start = () => root.getBoundingClientRect().top + scrollY;
  const travel = () => root.offsetHeight - stage.offsetHeight;
  const topOf = (i) => start() + travel() * i / LAST;

  // Pictures are only fetched as the section comes near, the current one and its neighbours first.
  const load = (i) => { const p = pics[i]; if (p && !p.src) { p.onload = paint; p.src = "/img/" + EVENTS[i][1]; } };
  let shown = -1, named = -1, queued = false;

  function paint() {
    queued = false;
    const box = root.getBoundingClientRect(), vh = innerHeight;
    if (box.top > vh * 1.5 || box.bottom < -vh * 0.5) return;
    let at = Math.min(Math.max(-box.top / travel(), 0), 1) * LAST;
    const now = Math.round(at);
    if (still.matches) at = now;
    for (const i of [now, now + 1, now - 1, now + 2]) load(i);

    // names fade away before they reach the title above or the credit and button below
    const step = rows[0].offsetHeight, mid = list.offsetTop, top = title.offsetTop + title.offsetHeight + step * 0.5, low = credit.offsetTop - step * 0.6;
    const room = (y) => Math.min(Math.max((y - top) / step + 0.5, 0), 1) * Math.min(Math.max((low - y) / step + 0.5, 0), 1);
    const bend = Math.min(innerWidth * 0.018, 26);
    rows.forEach((r, i) => {
      const d = i - at;
      r.style.transform = `translate3d(${-bend * d * d}px, ${d * step}px, 0)`;
      r.style.opacity = Math.abs(d) < 0.5 ? 1 : Math.max(0.66 - Math.abs(d) * 0.08, 0) * room(mid + d * step);
      r.style.visibility = r.style.opacity === "0" ? "hidden" : "";
    });
    if (now !== named) {
      named = now;
      rows.forEach((r, i) => { r.classList.toggle("on", i === now); if (i === now) r.setAttribute("aria-current", "true"); else r.removeAttribute("aria-current"); });
      const [, , , by, lic, page] = EVENTS[now];
      credit.replaceChildren("Photo: ", el("a", { href: COMMONS + page, target: "_blank", rel: "noopener" }, by), ", ",
        el("a", { href: lic[1], target: "_blank", rel: "noopener" }, lic[0]));
    }
    // the last picture stays up until the next one has arrived, so there is never an empty screen
    if (now !== shown && pics[now].complete && pics[now].naturalWidth) {
      shown = now;
      pics.forEach((p, i) => p.classList.toggle("on", i === now));
    }
    if (!still.matches) pics.forEach((p, i) => { if (Math.abs(i - at) < 1.5) p.style.transform = `translate3d(0, ${(i - at) * 5}%, 0) scale(1.12)`; });
    else pics.forEach((p) => { p.style.transform = ""; });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  still.addEventListener("change", queue);
  document.fonts?.ready.then(queue);
  paint();
})();
