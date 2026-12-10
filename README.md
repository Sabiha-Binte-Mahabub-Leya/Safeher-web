# 🛡️ SafeHer – Women's Safety Web App

A small, working web app that helps a woman tell the people she trusts **where she is, in one tap**.

**🔗 Live demo:** https://sabiha-binte-mahabub-leya.github.io/Safeher-web/

> SafeHer started as a Software Engineering course project (requirements, WBS, risk plan).
> This repo is the working MVP built from that design.

## ✨ Features
- **SOS button** – gets your GPS location and prepares a ready-to-send alert for every emergency contact (WhatsApp or SMS) with a Google Maps link.
- **Live location** – shows where you are on a free OpenStreetMap map; **Share location** uses the phone's share sheet (or copies the link on a laptop).
- **Emergency contacts** – add up to 5 trusted people; Bangladeshi phone number validation.
- **Helplines** – one-tap call to 999, 109 and 10921.
- **SOS history** – last 10 alerts with time and map link.
- **Private by design** – everything is stored in the browser (`localStorage`); no server, no login.

## 🛠️ Tech
HTML5 · CSS3 (responsive, mobile-first) · Vanilla JavaScript (ES6, async/await) · Geolocation API · Web Share API · localStorage · OpenStreetMap embed · GitHub Pages

## 📸 Screenshot
<!-- Add a screenshot: take one on your phone, upload it to the repo as screenshot.png -->
<!-- ![SafeHer screenshot](screenshot.png) -->

## 🚀 Run locally
1. Download or clone this repo.
2. Open `index.html` in Chrome.
   (Location needs `https://` or `localhost`. If it doesn't work from the file, run `python -m http.server` in the folder and open http://localhost:8000.)

## 🧠 What I learned
- Using browser APIs (Geolocation, Web Share, Clipboard) with Promises and `async/await`
- Saving data on the client with `localStorage`
- Safe DOM updates with `textContent` (avoids HTML injection)
- Input validation with regular expressions
- Deploying a static site with GitHub Pages

## 🗺️ Next steps (roadmap)
- [ ] Rebuild the frontend in **React**
- [ ] **Node.js + Express** backend that sends real SMS automatically (e.g. via an SMS gateway)
- [ ] User accounts and a database (MongoDB)
- [ ] Live location tracking for a set time (share until I'm safe)
- [ ] Shake-to-SOS on mobile

## 👩‍💻 Author
**Sabiha Binte Mahabub Leya** – CSE, AIUB
