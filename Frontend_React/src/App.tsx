import { FormEvent, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { getAvailability, getBooking, isPassengerComplete, submitBooking } from "./api";
import { getTrain, trains } from "./data";
import type { Availability, BookingResponse, Passenger } from "./types";

function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="brand" aria-label="Railway Booking Portal home">
        <span className="brand-mark" aria-hidden="true">R</span>
        <span>Railway<span className="brand-light">Booking</span></span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <NavLink to="/trains">Trains</NavLink>
        <NavLink to="/" end>Book a ticket</NavLink>
      </nav>
      <span className="header-note"><span className="live-dot" /> Travel made simple</span>
    </header>
  );
}

function PageIntro({ eyebrow, title, copy }: { eyebrow: string; title: ReactNode; copy: string }) {
  return (
    <div className="page-intro">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="intro-copy">{copy}</p>
    </div>
  );
}

function HomePage() {
  return (
    <main className="page-shell">
      <PageIntro
        eyebrow="Find your next journey"
        title={<>A better way to<br /><span className="title-accent">get there.</span></>}
        copy="Explore routes, check seats, and book your next railway adventure."
      />
      <section className="search-strip" aria-label="Train search">
        <div className="search-icon" aria-hidden="true">↗</div>
        <div>
          <strong>Looking for a train?</strong>
          <p>Choose a train below to explore the journey and check availability.</p>
        </div>
        <span className="catalog-tag">4 DEMO ROUTES</span>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ROUTE DIRECTORY</p>
            <h2>Train information</h2>
          </div>
          <span className="muted">{trains.length} journeys</span>
        </div>
        <div className="table-card">
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Zone</th>
                  <th>Train number</th>
                  <th>Train name</th>
                  <th>Source station</th>
                  <th>Destination station</th>
                  <th aria-label="View train details" />
                </tr>
              </thead>
              <tbody>
                {trains.map((train) => (
                  <tr key={train.trainNo}>
                    <td><span className="zone-label">{train.zone}</span></td>
                    <td className="mono">{train.trainNo}</td>
                    <td><Link className="train-link" to={`/trains/${train.trainNo}`}>{train.trainName}</Link></td>
                    <td>{train.fromStation}</td>
                    <td>{train.toStation}</td>
                    <td><Link className="arrow-link" to={`/trains/${train.trainNo}`} aria-label={`View ${train.trainName}`}>↗</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <p className="demo-note">Route descriptions and example fares are demo data. Seat availability is requested from the booking service.</p>
      </section>
    </main>
  );
}

function TrainPage() {
  const { trainNo } = useParams();
  const train = getTrain(trainNo);
  const navigate = useNavigate();
  const [travelDate, setTravelDate] = useState("2026-12-15");
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function checkAvailability(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!train) return;
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const results = await getAvailability(train.trainNo);
      setAvailability(results.filter((item) => item.dateOfTravel === travelDate));
    } catch (requestError) {
      setAvailability([]);
      setError(requestError instanceof Error ? requestError.message : "Could not load seat availability.");
    } finally {
      setLoading(false);
    }
  }

  if (!train) return <NotFoundPage />;

  return (
    <main className="page-shell">
      <Link to="/trains" className="back-link">← All trains</Link>
      <PageIntro
        eyebrow={`${train.zone.toUpperCase()} ZONE · TRAIN ${train.trainNo}`}
        title={<>{train.fromStation}<span className="route-arrow"> → </span>{train.toStation}</>}
        copy={`${train.trainName} connects ${train.fromStation} and ${train.toStation}.`}
      />
      <section className="journey-card">
        <div className="journey-station">
          <span className="station-time">{train.departureTime}</span>
          <strong>{train.fromStation}</strong>
          <small>Departure</small>
        </div>
        <div className="journey-line"><span>TRAIN {train.trainNo}</span><i /></div>
        <div className="journey-station destination">
          <span className="station-time">{train.arrivalTime}</span>
          <strong>{train.toStation}</strong>
          <small>Arrival</small>
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div><p className="eyebrow">PLAN YOUR TRIP</p><h2>Check availability</h2></div>
          <span className="class-tag">Sleeper class</span>
        </div>
        <form className="availability-form" onSubmit={checkAvailability}>
          <label htmlFor="travel-date">Date of travel</label>
          <input id="travel-date" type="date" value={travelDate} onChange={(event) => setTravelDate(event.target.value)} required />
          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? "Checking…" : "Check availability"}
            {!loading && <span aria-hidden="true">↗</span>}
          </button>
        </form>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {searched && !loading && !error && availability.length === 0 && (
          <div className="empty-state">No seats were returned for this train and date. Try another date.</div>
        )}
        {availability.length > 0 && (
          <div className="table-card availability-card">
            <div className="table-scroll">
              <table>
                <thead><tr><th>Class</th><th>Available seats</th><th>Fare</th><th /></tr></thead>
                <tbody>
                  {availability.map((item) => (
                    <tr key={`${item.trainNo}-${item.dateOfTravel}`}>
                      <td><span className="class-cell">Sleeper</span></td>
                      <td><span className="seat-count">{item.seatsAvailable}</span><span className="muted"> seats</span></td>
                      <td>₹{train.demoFare.toLocaleString("en-IN")} <small className="muted">demo fare</small></td>
                      <td><button className="button button-small button-primary" type="button" onClick={() => navigate(`/booking?${new URLSearchParams({
                        trainNo: train.trainNo,
                        region: train.region,
                        from: train.fromStation,
                        to: train.toStation,
                        date: travelDate,
                        seats: "1",
                      })}`)}>Book now <span aria-hidden="true">→</span></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <p className="demo-note">Availability comes from the booking service. The displayed class and fare are illustrative demo values.</p>
      </section>
    </main>
  );
}

interface Trip {
  region: string;
  trainNo: string;
  trainName: string;
  fromStation: string;
  toStation: string;
  travelDate: string;
  noOfSeats: number;
}

const bookingExamples: Trip[] = [
  { region: "North", trainNo: "12345", trainName: "Express Train", fromStation: "Station A", toStation: "Station B", travelDate: "2026-12-15", noOfSeats: 2 },
  { region: "South", trainNo: "67890", trainName: "Local Train", fromStation: "Station C", toStation: "Station D", travelDate: "2026-12-16", noOfSeats: 3 },
  { region: "East", trainNo: "54321", trainName: "Superfast Train", fromStation: "Station E", toStation: "Station F", travelDate: "2026-12-17", noOfSeats: 1 },
  { region: "West", trainNo: "98765", trainName: "Passenger Train", fromStation: "Station G", toStation: "Station H", travelDate: "2026-12-18", noOfSeats: 4 },
];

const emptyPassenger = (): Passenger => ({ passengerName: "", passengerGender: "", passengerAge: "" });

function BookingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState("");
  const [passengers, setPassengers] = useState<Passenger[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const customTrip = useMemo((): Trip | null => {
    const trainNo = searchParams.get("trainNo");
    if (!trainNo) return null;
    const train = getTrain(trainNo);
    if (!train) return null;
    return {
      region: searchParams.get("region") || train.region,
      trainNo,
      trainName: train.trainName,
      fromStation: searchParams.get("from") || train.fromStation,
      toStation: searchParams.get("to") || train.toStation,
      travelDate: searchParams.get("date") || "2026-12-15",
      noOfSeats: Math.max(1, Number(searchParams.get("seats")) || 1),
    };
  }, [searchParams]);

  const trips = useMemo(() => {
    if (!customTrip) return bookingExamples;
    return bookingExamples.map((trip) =>
      trip.trainNo === customTrip.trainNo ? customTrip : trip,
    );
  }, [customTrip]);

  useEffect(() => {
    if (!customTrip) return;
    setSelectedId(customTrip.trainNo);
    setPassengers(Array.from({ length: customTrip.noOfSeats }, emptyPassenger));
  }, [customTrip]);

  function chooseTrip(trip: Trip) {
    setSelectedId(trip.trainNo);
    setPassengers(Array.from({ length: trip.noOfSeats }, emptyPassenger));
    setError("");
  }

  const selectedTrip = trips.find((trip) => trip.trainNo === selectedId);

  function updatePassenger(index: number, field: keyof Passenger, value: string) {
    setPassengers((current) => current.map((passenger, passengerIndex) =>
      passengerIndex === index ? { ...passenger, [field]: value } : passenger,
    ));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTrip) {
      setError("Select a train before submitting your booking.");
      return;
    }
    if (!passengers.length || !passengers.every(isPassengerComplete)) {
      setError("Enter each passenger's name, gender, and age (0–120).");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const response = await submitBooking({
        region: selectedTrip.region,
        trainNo: selectedTrip.trainNo,
        travelDate: selectedTrip.travelDate,
        fromStation: selectedTrip.fromStation,
        toStation: selectedTrip.toStation,
        noOfSeats: passengers.length,
        bookingDetails: passengers.map((passenger) => ({
          passengerName: passenger.passengerName.trim(),
          passengerGender: passenger.passengerGender,
          passengerAge: Number(passenger.passengerAge),
        })),
      });
      navigate(`/booking/${encodeURIComponent(response.pnr)}`, { state: { accepted: response } });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Your booking could not be submitted.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="page-shell">
      <PageIntro
        eyebrow="KAFKA DEMO · MAKE A RESERVATION"
        title={<>Your journey,<br /><span className="title-accent">your way.</span></>}
        copy="Select a route, add passenger details, and submit your booking request."
      />
      <form onSubmit={handleSubmit}>
        <section className="content-section booking-section">
          <div className="section-heading">
            <div><p className="eyebrow">STEP 01</p><h2>Select a journey</h2></div>
            <span className="muted">Choose one train</span>
          </div>
          <div className="table-card">
            <div className="table-scroll">
              <table className="booking-table">
                <thead>
                  <tr><th>Select</th><th>Region</th><th>Train no.</th><th>Train name</th><th>From station</th><th>To station</th><th>Travel date</th><th>Seats</th></tr>
                </thead>
                <tbody>
                  {trips.map((trip) => (
                    <tr key={trip.trainNo} className={selectedId === trip.trainNo ? "selected-row" : ""}>
                      <td><input aria-label={`Select ${trip.trainName}`} type="radio" name="selected-trip" checked={selectedId === trip.trainNo} onChange={() => chooseTrip(trip)} /></td>
                      <td>{trip.region}</td>
                      <td className="mono">{trip.trainNo}</td>
                      <td><strong>{trip.trainName}</strong></td>
                      <td>{trip.fromStation}</td>
                      <td>{trip.toStation}</td>
                      <td className="mono">{trip.travelDate}</td>
                      <td>{trip.noOfSeats}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className={`content-section passenger-section ${!selectedTrip ? "is-disabled" : ""}`}>
          <div className="section-heading">
            <div><p className="eyebrow">STEP 02</p><h2>Passenger details</h2></div>
            <button type="button" className="button button-outline" disabled={!selectedTrip} onClick={() => setPassengers((current) => [...current, emptyPassenger()])}>
              <span aria-hidden="true">＋</span> Add passenger
            </button>
          </div>
          <div className="table-card">
            <div className="table-scroll">
              <table>
                <thead><tr><th>Sr. no.</th><th>Passenger name</th><th>Gender</th><th>Age</th><th /></tr></thead>
                <tbody>
                  {passengers.length === 0 ? (
                    <tr><td colSpan={5} className="table-empty">{selectedTrip ? "Add a passenger to continue." : "Select a train to enter passenger details."}</td></tr>
                  ) : passengers.map((passenger, index) => (
                    <tr key={index}>
                      <td className="mono">{String(index + 1).padStart(2, "0")}</td>
                      <td><input className="table-input name-input" aria-label={`Passenger ${index + 1} name`} placeholder="Full name" value={passenger.passengerName} onChange={(event) => updatePassenger(index, "passengerName", event.target.value)} required disabled={!selectedTrip} /></td>
                      <td><select className="table-input" aria-label={`Passenger ${index + 1} gender`} value={passenger.passengerGender} onChange={(event) => updatePassenger(index, "passengerGender", event.target.value)} required disabled={!selectedTrip}><option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></td>
                      <td><input className="table-input age-input" type="number" min="0" max="120" aria-label={`Passenger ${index + 1} age`} placeholder="Age" value={passenger.passengerAge} onChange={(event) => updatePassenger(index, "passengerAge", event.target.value)} required disabled={!selectedTrip} /></td>
                      <td><button className="remove-button" type="button" aria-label={`Remove passenger ${index + 1}`} onClick={() => setPassengers((current) => current.filter((_, passengerIndex) => passengerIndex !== index))} disabled={!selectedTrip}>Remove</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <div className="submit-row">
            <span className="muted">{passengers.length} passenger{passengers.length === 1 ? "" : "s"} · {selectedTrip?.travelDate || "No journey selected"}</span>
            <button className="button button-primary" type="submit" disabled={!selectedTrip || submitting || passengers.length === 0}>
              {submitting ? "Submitting…" : "Submit booking"} {!submitting && <span aria-hidden="true">↗</span>}
            </button>
          </div>
        </section>
      </form>
    </main>
  );
}

function BookingDetailsPage() {
  const { pnr = "" } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const accepted = (location.state as { accepted?: BookingResponse } | null)?.accepted;
  const [booking, setBooking] = useState<BookingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadBooking() {
    setLoading(true);
    setError("");
    try {
      setBooking(await getBooking(pnr));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Could not load this booking.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBooking();
  }, [pnr]);

  const shownBooking = booking || accepted;

  return (
    <main className="page-shell">
      <PageIntro
        eyebrow="BOOKING CONFIRMATION"
        title={<>Your trip is<br /><span className="title-accent">on its way.</span></>}
        copy="Your booking request has been sent to the railway reservation service."
      />
      <section className="pnr-card">
        <div>
          <p className="eyebrow">YOUR PNR</p>
          <h2>{pnr}</h2>
          <p className="muted">Keep this number to look up your booking.</p>
        </div>
        <span className={`status-pill status-${(shownBooking?.ticketStatus || "pending").toLowerCase()}`}>{shownBooking?.ticketStatus || "PENDING"}</span>
      </section>

      {loading && <div className="empty-state">Loading your booking details…</div>}
      {error && (
        <div className="alert alert-info" role="status">
          <span>{accepted ? "The request was accepted. Booking details may take a moment to appear." : error}</span>
          <button className="text-button" type="button" onClick={() => void loadBooking()} disabled={loading}>Try again</button>
        </div>
      )}
      {shownBooking && (
        <section className="content-section">
          <div className="section-heading"><div><p className="eyebrow">RESERVATION SUMMARY</p><h2>Booking details</h2></div></div>
          <div className="details-grid">
            <Detail label="Train number" value={shownBooking.trainNo} />
            <Detail label="Journey" value={`${shownBooking.fromStation} → ${shownBooking.toStation}`} />
            <Detail label="Travel date" value={shownBooking.travelDate} />
            <Detail label="Departure" value={shownBooking.boardingTime || "Pending confirmation"} />
            <Detail label="Passengers" value={String(shownBooking.noOfSeats)} />
            <Detail label="Ticket amount" value={`₹${Number(shownBooking.ticketAmount).toLocaleString("en-IN")}`} />
          </div>
          {shownBooking.bookingDetails.length > 0 && (
            <div className="table-card passenger-result">
              <div className="table-scroll">
                <table>
                  <thead><tr><th>Passenger</th><th>Gender</th><th>Age</th><th>Seat</th></tr></thead>
                  <tbody>{shownBooking.bookingDetails.map((passenger, index) => (
                    <tr key={`${passenger.passengerName}-${index}`}><td>{passenger.passengerName}</td><td>{passenger.passengerGender}</td><td>{passenger.passengerAge}</td><td>{passenger.seatNo || "Pending"}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}
      <div className="details-actions">
        <Link className="button button-outline" to="/trains">Explore trains</Link>
        {!searchParams.has("from") && <span className="muted">Reference: {pnr}</span>}
      </div>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="detail-item"><span>{label}</span><strong>{value}</strong></div>;
}

function NotFoundPage() {
  return (
    <main className="page-shell not-found">
      <p className="eyebrow">404 · ROUTE NOT FOUND</p>
      <h1>We couldn't find that page.</h1>
      <Link to="/trains" className="button button-primary">Back to trains <span aria-hidden="true">→</span></Link>
    </main>
  );
}

export default function App() {
  return (
    <div className="app">
      <Header />
      <Routes>
        <Route path="/" element={<BookingPage />} />
        <Route path="/trains" element={<HomePage />} />
        <Route path="/trains/:trainNo" element={<TrainPage />} />
        <Route path="/booking" element={<BookingPage />} />
        <Route path="/booking/:pnr" element={<BookingDetailsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <footer className="site-footer">
        <span>Railway Booking Portal</span>
        <span>Built for a smoother journey.</span>
      </footer>
    </div>
  );
}
