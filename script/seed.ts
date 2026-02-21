import { storage } from "../server/storage";

async function seed() {
  console.log("Starting seed...");
  try {
    const existingRides = await storage.getRides();
    if (existingRides.length === 0) {
      console.log("No rides found, inserting seed data...");
      const user1 = await storage.createUser({
        fullName: "Alex Driver",
        email: "alex@example.com",
        phone: "555-0123",
        password: "password123",
        role: "driver"
      });
      
      const user2 = await storage.createUser({
        fullName: "Sam Passenger",
        email: "sam@example.com",
        phone: "555-0199",
        password: "password123",
        role: "passenger"
      });

      await storage.createRide({
        driverId: user1.id,
        source: "San Francisco, CA",
        destination: "Los Angeles, CA",
        departureTime: new Date(Date.now() + 86400000), // tomorrow
        availableSeats: 3,
        carModel: "Tesla Model 3",
        carMileage: "120",
        pricePerSeat: "45.00",
      });

      await storage.createRide({
        driverId: user1.id,
        source: "New York, NY",
        destination: "Boston, MA",
        departureTime: new Date(Date.now() + 172800000), // day after
        availableSeats: 2,
        carModel: "Toyota Prius",
        carMileage: "85",
        pricePerSeat: "30.00",
      });
      console.log("Seed data inserted.");
    } else {
      console.log("Database already seeded.");
    }
  } catch (error) {
    console.error("Error during seed:", error);
  }
  process.exit(0);
}

seed();