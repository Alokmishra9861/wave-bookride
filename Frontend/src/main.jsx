import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { BookingProvider } from "./context/BookingContext.jsx"; // adjust path if needed

createRoot(document.getElementById("root")).render(
  <BookingProvider>
    <App />
  </BookingProvider>,
);
