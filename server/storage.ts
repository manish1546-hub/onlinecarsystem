import { users, rides, bookings, type User, type InsertUser, type Ride, type InsertRide, type Booking, type InsertBooking } from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  getRides(params?: { source?: string; destination?: string; date?: string }): Promise<(Ride & { driver?: User })[]>;
  getRide(id: number): Promise<(Ride & { driver?: User }) | undefined>;
  createRide(ride: InsertRide): Promise<Ride>;

  getBookings(passengerId: number): Promise<(Booking & { ride?: Ride })[]>;
  createBooking(booking: InsertBooking): Promise<Booking>;

  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({
      pool,
      createTableIfMissing: true,
    });
  }

  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getRides(params?: { source?: string; destination?: string; date?: string }): Promise<(Ride & { driver?: User })[]> {
    let query = db.select({
      ride: rides,
      driver: users
    }).from(rides)
      .leftJoin(users, eq(rides.driverId, users.id));

    const results = await query;
    return results.map(r => ({ ...r.ride, driver: r.driver || undefined }));
  }

  async getRide(id: number): Promise<(Ride & { driver?: User }) | undefined> {
    const [result] = await db.select({
      ride: rides,
      driver: users
    }).from(rides)
      .leftJoin(users, eq(rides.driverId, users.id))
      .where(eq(rides.id, id));
    
    if (!result) return undefined;
    return { ...result.ride, driver: result.driver || undefined };
  }

  async createRide(insertRide: InsertRide): Promise<Ride> {
    const [ride] = await db.insert(rides).values(insertRide).returning();
    return ride;
  }

  async getBookings(passengerId: number): Promise<(Booking & { ride?: Ride })[]> {
    const results = await db.select({
      booking: bookings,
      ride: rides
    }).from(bookings)
      .leftJoin(rides, eq(bookings.rideId, rides.id))
      .where(eq(bookings.passengerId, passengerId));

    return results.map(r => ({ ...r.booking, ride: r.ride || undefined }));
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const [booking] = await db.insert(bookings).values(insertBooking).returning();
    return booking;
  }
}

export const storage = new DatabaseStorage();
