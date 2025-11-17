const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

// ----- App Setup -----
const app = express();
app.use(cors());
app.use(express.json());

// ----- MongoDB Connection -----
const uri = "mongodb+srv://login-user:HlBIPY1Q8iANPZof@cluster0.gdayzte.mongodb.net/?appName=Cluster0";
const client = new MongoClient(uri);

let bookingCollection;

async function connectDB() {
  try {
    await client.connect();
    const db = client.db("hotelBookingDB"); // database name
    bookingCollection = db.collection("bookings"); // collection name
    console.log("MongoDB connected");
  } catch (err) {
    console.log("DB connection error:", err);
  }
}
connectDB();

// ----- Routes -----

// Create a new booking
app.post("/api/bookings", async (req, res) => {
  try {
    const bookingData = {
      ...req.body,
      paymentStatus: req.body.paymentStatus || "Paid", // default payment
    };
    const result = await bookingCollection.insertOne(bookingData);
    res.status(201).json({ success: true, booking: { ...bookingData, _id: result.insertedId } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get all bookings
app.get("/api/bookings", async (req, res) => {
  try {
    const { category } = req.query;
    let query = {};
    if (category) query.category = category;
    const bookings = await bookingCollection.find(query).toArray();
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Get single booking by ID
app.get("/api/bookings/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const booking = await bookingCollection.findOne({ _id: new ObjectId(id) });
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete booking by ID
app.delete("/api/bookings/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const result = await bookingCollection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) return res.status(404).json({ success: false, message: "Booking not found" });
    res.json({ success: true, message: "Booking deleted" });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update booking by ID
app.put("/api/bookings/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const updateData = { $set: req.body };
    const result = await bookingCollection.updateOne({ _id: new ObjectId(id) }, updateData);
    if (result.matchedCount === 0) return res.status(404).json({ success: false, message: "Booking not found" });
    const updatedBooking = await bookingCollection.findOne({ _id: new ObjectId(id) });
    res.json({ success: true, booking: updatedBooking });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----- Start Server -----
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
