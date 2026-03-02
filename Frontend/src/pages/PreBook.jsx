import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";

const PreBook = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [rides, setRides] = useState([]);

  useEffect(() => {
    const fetchRides = async () => {
      const res = await api.post(
        "/rides/search",
        location.state.rideData,
      );

      setRides(res.data.rides);
    };

    fetchRides();
  }, []);

  const selectRide = (ride) => {
    navigate("/booking-confirm", {
      state: {
        ride,
        rideData: location.state.rideData,
      },
    });
  };

  return (
    <div>
      <h2>Select Your Ride</h2>

      {rides.map((ride, index) => (
        <div key={index}>
          <h3>{ride.type}</h3>
          <p>Price: ₹{ride.price}</p>
          <p>ETA: {ride.eta}</p>
          <button onClick={() => selectRide(ride)}>Select</button>
        </div>
      ))}
    </div>
  );
};

export default PreBook;
