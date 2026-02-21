import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupAuth(app);

  app.post(api.auth.register.path, async (req, res, next) => {
    try {
      const existingUser = await storage.getUserByEmail(req.body.email);
      if (existingUser) {
        return res.status(400).send("Email already exists");
      }
      const user = await storage.createUser(req.body);
      req.login(user, (err) => {
        if (err) return next(err);
        res.status(201).json(user);
      });
    } catch (error) {
      next(error);
    }
  });

  app.post(api.auth.login.path, (req, res, next) => {
    const passport = require("passport");
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info?.message || "Login failed" });
      req.login(user, (err: any) => {
        if (err) return next(err);
        res.status(200).json(user);
      });
    })(req, res, next);
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.status(200).json({ message: "Logged out successfully" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Not authenticated");
    res.json(req.user);
  });

  app.get(api.rides.list.path, async (req, res) => {
    const rides = await storage.getRides(req.query);
    res.json(rides);
  });

  app.get(api.rides.get.path, async (req, res) => {
    const ride = await storage.getRide(Number(req.params.id));
    if (!ride) return res.status(404).json({ message: "Ride not found" });
    res.json(ride);
  });

  app.post(api.rides.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Not authenticated");
    try {
      const bodySchema = api.rides.create.input.extend({
        availableSeats: z.coerce.number(),
        carMileage: z.coerce.string(), // Keep as string if schema says text, or coerce if numeric
        pricePerSeat: z.coerce.string(),
        departureTime: z.coerce.date(),
      });
      const input = bodySchema.parse(req.body);
      const ride = await storage.createRide({ ...input, driverId: req.user!.id });
      res.status(201).json(ride);
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json(error.errors);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.bookings.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Not authenticated");
    const bookings = await storage.getBookings(req.user!.id);
    res.json(bookings);
  });

  app.post(api.bookings.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).send("Not authenticated");
    try {
      const input = api.bookings.create.input.parse(req.body);
      const booking = await storage.createBooking({ ...input, passengerId: req.user!.id });
      res.status(201).json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) return res.status(400).json(error.errors);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
