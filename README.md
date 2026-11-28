# Tourism Hotel Booking System

HarborStay is a working tourism booking demo. Search a destination, compare stays, and confirm a reservation. The browser keeps the booking, and the Node server stores a copy when the API is running.

Built by Chanul Dewdisa Nakandala as a portfolio project.

## What you can do

- Search by city, region, or hotel name
- Set check-in, check-out, and guest count
- Sort by match, price, or rating
- Open a stay and confirm a booking with a reference number
- Review saved bookings in this browser
- Post the same booking to `POST /api/bookings` when the server is running

The match order is a scored ranking (rating, city match, price, and guest fit). It is not a remote AI model.

## Run it

```bash
npm start
```

Open [http://localhost:4173](http://localhost:4173).

You can also open `frontend/index.html` directly. Search and booking still work. The API sync is skipped when the page is not served by the backend.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | Server check and booking count |
| GET | `/api/bookings` | Bookings stored in this server process |
| POST | `/api/bookings` | Save a booking (`name`, `email`, `hotel`) |

Bookings in the API live in memory and reset when the server stops. The browser copy stays in `localStorage`.

## Layout

```
frontend/index.html   Demo interface
frontend/styles.css
frontend/app.js
backend/server.js     Static host and booking API
```

## Author

Chanul Dewdisa Nakandala  
GitHub: https://github.com/DewdisaC  
LinkedIn: https://www.linkedin.com/in/chanul-nakandala-b460b5340/
