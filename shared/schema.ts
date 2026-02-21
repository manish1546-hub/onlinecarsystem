import { pgTable, text, serial, integer, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  password: text("password").notNull(),
  role: text("role").notNull(), // 'driver' or 'passenger'
  rating: numeric("rating").default('5.0'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const rides = pgTable("rides", {
  id: serial("id").primaryKey(),
  driverId: integer("driver_id").notNull(),
  source: text("source").notNull(),
  destination: text("destination").notNull(),
  departureTime: timestamp("departure_time").notNull(),
  availableSeats: integer("available_seats").notNull(),
  carModel: text("car_model").notNull(),
  carMileage: numeric("car_mileage").notNull(),
  pricePerSeat: numeric("price_per_seat").notNull(),
  status: text("status").notNull().default('active'), // 'active', 'completed', 'cancelled'
  createdAt: timestamp("created_at").defaultNow(),
});

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  rideId: integer("ride_id").notNull(),
  passengerId: integer("passenger_id").notNull(),
  seatsBooked: integer("seats_booked").notNull().default(1),
  status: text("status").notNull().default('confirmed'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersRelations = relations(users, ({ many }) => ({
  rides: many(rides, { relationName: "driverRides" }),
  bookings: many(bookings, { relationName: "passengerBookings" }),
}));

export const ridesRelations = relations(rides, ({ one, many }) => ({
  driver: one(users, {
    fields: [rides.driverId],
    references: [users.id],
    relationName: "driverRides",
  }),
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  ride: one(rides, {
    fields: [bookings.rideId],
    references: [rides.id],
  }),
  passenger: one(users, {
    fields: [bookings.passengerId],
    references: [users.id],
    relationName: "passengerBookings",
  }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true, rating: true, createdAt: true });
export const insertRideSchema = createInsertSchema(rides).omit({ id: true, driverId: true, status: true, createdAt: true });
export const insertBookingSchema = createInsertSchema(bookings).omit({ id: true, passengerId: true, status: true, createdAt: true });

export type User = typeof users.$inferSelect;
export type Ride = typeof rides.$inferSelect;
export type Booking = typeof bookings.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertRide = z.infer<typeof insertRideSchema>;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
