import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
const db = mongoose.connection.db;
try {
  await db.collection("bookings").dropIndex("bookingRef_1");
  console.log("✅ Dropped stale bookingRef_1 index");
} catch (e) {
  if (e.code === 27)
    console.log("ℹ️ Index bookingRef_1 did not exist — nothing to drop");
  else console.error("❌ Error:", e.message);
}
await mongoose.disconnect();
console.log("Done.");
