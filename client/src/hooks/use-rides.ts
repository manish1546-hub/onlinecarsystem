import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertRide, type InsertBooking } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// === RIDES ===

export function useRides(filters?: { source?: string; destination?: string; date?: string }) {
  // Construct query key based on filters to enable caching per search
  const queryKey = [api.rides.list.path, filters];
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      // Build URL with query params
      const url = new URL(api.rides.list.path, window.location.origin);
      if (filters?.source) url.searchParams.append("source", filters.source);
      if (filters?.destination) url.searchParams.append("destination", filters.destination);
      if (filters?.date) url.searchParams.append("date", filters.date);

      const res = await fetch(url.toString());
      if (!res.ok) throw new Error("Failed to fetch rides");
      return await res.json();
    },
  });
}

export function useRide(id: number) {
  return useQuery({
    queryKey: [api.rides.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.rides.get.path, { id });
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch ride details");
      return await res.json();
    },
    enabled: !!id,
  });
}

export function useCreateRide() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertRide) => {
      const res = await fetch(api.rides.create.path, {
        method: api.rides.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create ride");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.rides.list.path] });
      toast({
        title: "Ride Published!",
        description: "Your ride is now visible to passengers.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message,
      });
    },
  });
}

// === BOOKINGS ===

export function useBookings() {
  return useQuery({
    queryKey: [api.bookings.list.path],
    queryFn: async () => {
      const res = await fetch(api.bookings.list.path);
      if (!res.ok) throw new Error("Failed to fetch bookings");
      return await res.json();
    },
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertBooking) => {
      const res = await fetch(api.bookings.create.path, {
        method: api.bookings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to book ride");
      }
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.bookings.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.rides.list.path] }); // Update available seats
      toast({
        title: "Booking Confirmed!",
        description: "Have a safe trip.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Booking Failed",
        description: error.message,
      });
    },
  });
}
