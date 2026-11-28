const HOTELS = [
  { id: "galle-fort", name: "Galle Fort House", city: "Galle", region: "South Coast", price: 148, rating: 4.8, reviews: 326, type: "Boutique", maxGuests: 3, amenities: ["Ocean view", "Breakfast", "Pool", "Wi-Fi"], blurb: "A courtyard house inside the fort walls, a short walk from the ramparts and the lighthouse.", tone: "#1b6b73" },
  { id: "jungle-beach", name: "Jungle Beach Villa", city: "Galle", region: "South Coast", price: 210, rating: 4.9, reviews: 188, type: "Villa", maxGuests: 6, amenities: ["Private pool", "Chef", "Beach access"], blurb: "A quiet villa above a small cove, built for longer stays and small groups.", tone: "#0f3d44" },
  { id: "unawatuna", name: "Unawatuna Bay Rooms", city: "Unawatuna", region: "South Coast", price: 72, rating: 4.4, reviews: 541, type: "Guesthouse", maxGuests: 2, amenities: ["Beach", "Wi-Fi", "Air conditioning"], blurb: "Simple rooms a few minutes from the bay, priced for a coast weekend.", tone: "#c45c3e" },
  { id: "kandy-lake", name: "Kandy Lake Residency", city: "Kandy", region: "Hill Country", price: 96, rating: 4.6, reviews: 274, type: "Hotel", maxGuests: 3, amenities: ["Lake view", "Breakfast", "City center"], blurb: "Hill-city hotel facing the lake, useful as a base for the temple and the botanic gardens.", tone: "#3d6b4f" },
  { id: "ella-gap", name: "Ella Gap Lodge", city: "Ella", region: "Hill Country", price: 84, rating: 4.7, reviews: 412, type: "Lodge", maxGuests: 2, amenities: ["Viewpoint", "Breakfast", "Hiking"], blurb: "A small lodge on the gap, with early light over the valley and tea-country walks.", tone: "#6b4a32" },
  { id: "nuwara", name: "Nuwara Eliya Planter's Club", city: "Nuwara Eliya", region: "Hill Country", price: 130, rating: 4.5, reviews: 156, type: "Heritage", maxGuests: 2, amenities: ["Fireplace", "Garden", "Breakfast"], blurb: "A restored planter's bungalow for cool nights and slow mornings.", tone: "#245c6b" },
  { id: "colombo-sky", name: "Colombo Skyline", city: "Colombo", region: "West Coast", price: 118, rating: 4.3, reviews: 690, type: "City hotel", maxGuests: 3, amenities: ["Skyline", "Gym", "Airport transfer"], blurb: "A high-floor city hotel for arrival nights, meetings, and a short urban stay.", tone: "#243044" },
  { id: "mirissa", name: "Mirissa Tide House", city: "Mirissa", region: "South Coast", price: 160, rating: 4.8, reviews: 203, type: "Boutique", maxGuests: 4, amenities: ["Sunrise deck", "Breakfast", "Whale-watch desk"], blurb: "A cliff house east of the harbor, set up for early boats and quiet evenings.", tone: "#1a4e6b" }
];

const STORAGE_KEY = "harborstay-bookings";
const state = { hotel: null, nights: 1, query: {} };

const $ = (id) => document.getElementById(id);

function iso(date) {
  return date.toISOString().slice(0, 10);
}

function setDefaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 14);
  const end = new Date(start);
  end.setDate(start.getDate() + 3);
  $("checkin").value = iso(start);
  $("checkout").value = iso(end);
}

function nightsBetween(a, b) {
  const ms = new Date(b) - new Date(a);
  return Math.max(1, Math.round(ms / 86400000));
}

function readQuery() {
  const destination = $("destination").value.trim();
  const checkin = $("checkin").value;
  const checkout = $("checkout").value;
  const guests = Math.max(1, Number($("guests").value) || 1);
  const nights = checkin && checkout ? nightsBetween(checkin, checkout) : 1;
  return { destination, checkin, checkout, guests, nights };
}

function matches(hotel, query) {
  if (!query.destination) return true;
  const q = query.destination.toLowerCase();
  return [hotel.city, hotel.region, hotel.name, hotel.type].join(" ").toLowerCase().includes(q);
}

function matchScore(hotel, query) {
  let score = hotel.rating * 20;
  if (hotel.maxGuests >= query.guests) score += 15;
  if (query.destination && hotel.city.toLowerCase() === query.destination.toLowerCase()) score += 25;
  score -= hotel.price / 20;
  return score;
}

function money(n) {
  return `$${n.toLocaleString("en-US")}`;
}

function render() {
  const query = readQuery();
  state.query = query;
  state.nights = query.nights;
  let list = HOTELS.filter((hotel) => matches(hotel, query) && hotel.maxGuests >= query.guests);
  const sort = $("sort").value;
  list.sort((a, b) => {
    if (sort === "price") return a.price - b.price;
    if (sort === "rating") return b.rating - a.rating;
    return matchScore(b, query) - matchScore(a, query);
  });

  const place = query.destination || "Sri Lanka";
  $("results-title").textContent = `Stays in ${place}`;
  $("results-meta").textContent = query.checkin
    ? `${list.length} stays · ${query.nights} night${query.nights > 1 ? "s" : ""} · ${query.guests} guest${query.guests > 1 ? "s" : ""}`
    : `${list.length} stays`;

  if (!list.length) {
    $("results").innerHTML = `<p class="empty">No stays match that search. Try Galle, Kandy, Ella, or Colombo.</p>`;
    return;
  }

  $("results").innerHTML = list.map((hotel) => `
    <article class="card">
      <div class="swatch" style="background:${hotel.tone}">
        <strong>${hotel.city.slice(0, 2).toUpperCase()}</strong>
        <span>${hotel.type}</span>
      </div>
      <div class="card-body">
        <div class="match">${hotel.city === query.destination ? "Best match" : hotel.region}</div>
        <h3>${hotel.name}</h3>
        <div class="meta">${hotel.city} · ${hotel.rating.toFixed(1)} · ${hotel.reviews} reviews</div>
        <div class="card-foot">
          <div class="price">${money(hotel.price * query.nights)} <small>for ${query.nights} night${query.nights > 1 ? "s" : ""}</small></div>
          <button class="book-btn" type="button" data-id="${hotel.id}">View stay</button>
        </div>
      </div>
    </article>
  `).join("");
}

function openHotel(id) {
  const hotel = HOTELS.find((item) => item.id === id);
  if (!hotel) return;
  state.hotel = hotel;
  const query = state.query;
  $("dlg-city").textContent = `${hotel.city} · ${hotel.region}`;
  $("dlg-name").textContent = hotel.name;
  $("dlg-blurb").textContent = hotel.blurb;
  $("dlg-amenities").innerHTML = hotel.amenities.map((item) => `<li>${item}</li>`).join("");
  $("dlg-price").textContent = `${money(hotel.price)} / night · ${money(hotel.price * query.nights)} total`;
  $("dlg-nights").textContent = `· sleeps ${hotel.maxGuests}`;
  $("form-error").hidden = true;
  $("stay-dialog").showModal();
}

function loadBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveBooking(booking) {
  const all = loadBookings();
  all.unshift(booking);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
}

async function syncBooking(booking) {
  try {
    await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(booking)
    });
  } catch {
    /* File open or offline: the booking still lives in this browser. */
  }
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { toast.hidden = true; }, 4200);
}

function reference() {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `HS-${n}`;
}

function onBook(event) {
  event.preventDefault();
  const name = $("guest-name").value.trim();
  const email = $("guest-email").value.trim();
  const error = $("form-error");
  if (!name || !email.includes("@")) {
    error.textContent = "Add a name and a valid email to hold this stay.";
    error.hidden = false;
    return;
  }
  if (state.query.guests > state.hotel.maxGuests) {
    error.textContent = `${state.hotel.name} sleeps ${state.hotel.maxGuests}. Lower the guest count or pick another stay.`;
    error.hidden = false;
    return;
  }
  const booking = {
    ref: reference(),
    hotelId: state.hotel.id,
    hotel: state.hotel.name,
    city: state.hotel.city,
    name,
    email,
    checkin: state.query.checkin,
    checkout: state.query.checkout,
    guests: state.query.guests,
    total: state.hotel.price * state.nights
  };
  saveBooking(booking);
  syncBooking(booking);
  $("stay-dialog").close();
  showToast(`Booked ${booking.hotel}. Reference ${booking.ref}. Total ${money(booking.total)}.`);
}

function showBookings() {
  const list = loadBookings();
  $("bookings-list").innerHTML = list.length
    ? list.map((item) => `
        <div class="booking-row">
          <strong>${item.ref} · ${item.hotel}</strong>
          <span>${item.city} · ${item.checkin} to ${item.checkout} · ${item.guests} guests · ${money(item.total)}</span>
        </div>
      `).join("")
    : `<p class="empty">No bookings yet. Search a city and confirm a stay.</p>`;
  $("bookings-dialog").showModal();
}

$("search").addEventListener("submit", (event) => {
  event.preventDefault();
  render();
  document.getElementById("stays").scrollIntoView({ behavior: "smooth" });
});
$("sort").addEventListener("change", render);
$("results").addEventListener("click", (event) => {
  const button = event.target.closest("[data-id]");
  if (button) openHotel(button.dataset.id);
});
$("book-form").addEventListener("submit", onBook);
$("close-dialog").addEventListener("click", () => $("stay-dialog").close());
$("cancel-book").addEventListener("click", () => $("stay-dialog").close());
$("open-bookings").addEventListener("click", showBookings);
$("close-bookings").addEventListener("click", () => $("bookings-dialog").close());

setDefaultDates();
render();
