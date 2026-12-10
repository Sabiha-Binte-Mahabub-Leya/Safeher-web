// =====================================================
// SafeHer – main JavaScript file
// All data is saved in the browser (localStorage),
// so no server or database is needed for this MVP.
// =====================================================

// ---------- 1. Grab elements from the page ----------
const sosBtn = document.getElementById("sosBtn");
const statusEl = document.getElementById("status");
const sendLinksEl = document.getElementById("sendLinks");
const coordsEl = document.getElementById("coords");
const locateBtn = document.getElementById("locateBtn");
const shareBtn = document.getElementById("shareBtn");
const mapEl = document.getElementById("map");
const contactForm = document.getElementById("contactForm");
const nameInput = document.getElementById("nameInput");
const phoneInput = document.getElementById("phoneInput");
const formError = document.getElementById("formError");
const contactList = document.getElementById("contactList");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

// ---------- 2. Load saved data ----------
let contacts = JSON.parse(localStorage.getItem("safeher-contacts")) || [];
let history = JSON.parse(localStorage.getItem("safeher-history")) || [];

function saveContacts() {
  localStorage.setItem("safeher-contacts", JSON.stringify(contacts));
}
function saveHistory() {
  localStorage.setItem("safeher-history", JSON.stringify(history));
}

// ---------- 3. Helper functions ----------

// Turn a Bangladeshi number like 01712345678 into 8801712345678
// (WhatsApp needs the country code, without "+").
function toInternational(phone) {
  let digits = phone.replace(/\D/g, ""); // keep only numbers
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return "88" + digits;
  return digits;
}

// Valid BD mobile: 01XXXXXXXXX (11 digits) or with 880 in front
function isValidBDPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  return /^(880)?01[3-9]\d{8}$/.test(digits);
}

function mapsLink(lat, lng) {
  return `https://maps.google.com/?q=${lat},${lng}`;
}

// Wrap the browser Geolocation API in a Promise so we can use async/await
function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Your browser does not support location."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(err),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  });
}

// Show a small OpenStreetMap (free, no API key needed)
function showMap(lat, lng) {
  const d = 0.005; // how much area around the point to show
  const bbox = `${lng - d},${lat - d},${lng + d},${lat + d}`;
  mapEl.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  mapEl.classList.remove("hidden");
  coordsEl.innerHTML = `Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)} · <a href="${mapsLink(lat, lng)}" target="_blank" rel="noopener">Open in Google Maps</a>`;
}

function locationErrorMessage(err) {
  if (err.code === 1) return "Location permission denied. Please allow location access in your browser.";
  if (err.code === 3) return "Getting location took too long. Try again outdoors or turn on GPS.";
  return err.message || "Could not get your location.";
}

// ---------- 4. Contacts ----------
function renderContacts() {
  contactList.innerHTML = "";
  if (contacts.length === 0) {
    contactList.innerHTML = '<li class="muted">No contacts yet. Add at least one person you trust.</li>';
    return;
  }
  contacts.forEach((c, index) => {
    const li = document.createElement("li");
    const info = document.createElement("span");
    info.textContent = `${c.name} – ${c.phone}`; // textContent = safe from HTML injection
    const del = document.createElement("button");
    del.className = "delete-btn";
    del.title = "Delete";
    del.textContent = "🗑️";
    del.addEventListener("click", () => {
      contacts.splice(index, 1);
      saveContacts();
      renderContacts();
    });
    li.append(info, del);
    contactList.appendChild(li);
  });
}

contactForm.addEventListener("submit", (e) => {
  e.preventDefault(); // stop the page from reloading
  const name = nameInput.value.trim();
  const phone = phoneInput.value.trim();

  if (!isValidBDPhone(phone)) {
    formError.textContent = "Please enter a valid Bangladeshi mobile number (e.g. 01712345678).";
    return;
  }
  if (contacts.length >= 5) {
    formError.textContent = "You can save up to 5 contacts.";
    return;
  }
  formError.textContent = "";
  contacts.push({ name, phone });
  saveContacts();
  renderContacts();
  contactForm.reset();
});

// ---------- 5. SOS ----------
sosBtn.addEventListener("click", async () => {
  if (contacts.length === 0) {
    statusEl.textContent = "⚠️ Add at least one emergency contact first.";
    return;
  }

  sosBtn.disabled = true;
  statusEl.textContent = "Getting your location…";
  sendLinksEl.innerHTML = "";

  try {
    const { lat, lng } = await getLocation();
    showMap(lat, lng);

    const time = new Date().toLocaleString();
    const message =
      `🚨 SOS! I need help. This is my current location: ${mapsLink(lat, lng)} (sent ${time} from SafeHer)`;

    // Build one WhatsApp + one SMS button per contact.
    // (A website cannot send SMS by itself; these buttons open
    //  WhatsApp / the SMS app with the message already written.)
    contacts.forEach((c) => {
      const wa = document.createElement("a");
      wa.className = "btn btn-whatsapp";
      wa.target = "_blank";
      wa.rel = "noopener";
      wa.href = `https://wa.me/${toInternational(c.phone)}?text=${encodeURIComponent(message)}`;
      wa.textContent = `WhatsApp ${c.name}`;

      const sms = document.createElement("a");
      sms.className = "btn btn-outline";
      sms.href = `sms:${c.phone}?body=${encodeURIComponent(message)}`;
      sms.textContent = `SMS ${c.name}`;

      sendLinksEl.append(wa, sms);
    });

    statusEl.textContent = "✅ Location ready. Tap a button below to send the alert:";

    // Save to history (newest first, keep last 10)
    history.unshift({ time, lat, lng });
    history = history.slice(0, 10);
    saveHistory();
    renderHistory();
  } catch (err) {
    statusEl.textContent = "❌ " + locationErrorMessage(err);
  } finally {
    sosBtn.disabled = false;
  }
});

// ---------- 6. Location buttons ----------
locateBtn.addEventListener("click", async () => {
  coordsEl.textContent = "Getting your location…";
  try {
    const { lat, lng } = await getLocation();
    showMap(lat, lng);
  } catch (err) {
    coordsEl.textContent = locationErrorMessage(err);
  }
});

shareBtn.addEventListener("click", async () => {
  try {
    const { lat, lng } = await getLocation();
    showMap(lat, lng);
    const link = mapsLink(lat, lng);

    if (navigator.share) {
      // Mobile phones: opens the native share sheet
      await navigator.share({ title: "My location", text: "This is where I am right now:", url: link });
    } else {
      // Laptops: copy the link instead
      await navigator.clipboard.writeText(link);
      coordsEl.innerHTML += "<br>📋 Link copied to clipboard!";
    }
  } catch (err) {
    if (err.name !== "AbortError") coordsEl.textContent = locationErrorMessage(err);
  }
});

// ---------- 7. History ----------
function renderHistory() {
  historyList.innerHTML = "";
  if (history.length === 0) {
    historyList.innerHTML = '<li class="muted">No SOS sent yet.</li>';
    return;
  }
  history.forEach((h) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>${h.time}</span><a href="${mapsLink(h.lat, h.lng)}" target="_blank" rel="noopener">View</a>`;
    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  history = [];
  saveHistory();
  renderHistory();
});

// ---------- 8. Start ----------
renderContacts();
renderHistory();
