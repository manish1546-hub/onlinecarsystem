import { useLocation } from "wouter";
import { useRides, useCreateBooking } from "@/hooks/use-rides";
import { useUser } from "@/hooks/use-auth";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Loader2, MapPin, Calendar, Clock, Car, Star, Armchair } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

export default function SearchRide() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split("?")[1]);
  
  const filters = {
    source: searchParams.get("source") || undefined,
    destination: searchParams.get("destination") || undefined,
    date: searchParams.get("date") || undefined,
  };

  const { data: rides, isLoading } = useRides(filters);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      {/* Search Header */}
      <div className="bg-white border-b border-slate-200 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Find a ride</h1>
          <div className="flex flex-wrap gap-2 text-slate-500 items-center">
            {filters.source && <span>From <strong>{filters.source}</strong></span>}
            {filters.destination && <span>to <strong>{filters.destination}</strong></span>}
            {filters.date && <span>on <strong>{filters.date}</strong></span>}
            {!filters.source && !filters.destination && <span>Showing all available rides</span>}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Filters Sidebar (Visual only for now) */}
          <div className="hidden lg:block space-y-6">
            <Card className="border-slate-100 shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-lg">Filters</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Price Range</label>
                    <div className="flex items-center gap-2">
                      <Input type="number" placeholder="Min" className="h-9" />
                      <span className="text-slate-400">-</span>
                      <Input type="number" placeholder="Max" className="h-9" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Departure Time</label>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="outline" className="cursor-pointer hover:bg-slate-100">Before 6:00</Badge>
                      <Badge variant="outline" className="cursor-pointer hover:bg-slate-100">6:00 - 12:00</Badge>
                      <Badge variant="outline" className="cursor-pointer hover:bg-slate-100">12:00 - 18:00</Badge>
                      <Badge variant="outline" className="cursor-pointer hover:bg-slate-100">After 18:00</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results List */}
          <div className="lg:col-span-2 space-y-4">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : rides?.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl border border-slate-100">
                <Car className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900">No rides found</h3>
                <p className="text-slate-500">Try changing your search criteria.</p>
              </div>
            ) : (
              rides?.map((ride) => (
                <RideCard key={ride.id} ride={ride} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function RideCard({ ride }: { ride: any }) {
  const { data: user } = useUser();
  const { mutateAsync: bookRide, isPending } = useCreateBooking();
  const [open, setOpen] = useState(false);

  const handleBook = async () => {
    try {
      await bookRide({
        rideId: ride.id,
        seatsBooked: 1 // Default to 1 seat for now
      });
      setOpen(false);
    } catch (error) {
      // Handled by hook
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-100 transition-all cursor-pointer group">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Time & Route */}
            <div className="flex-1 space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex flex-col items-center gap-1 mt-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-300"></div>
                  <div className="w-0.5 h-10 bg-slate-200"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
                </div>
                <div className="flex-1 space-y-6">
                  <div>
                    <p className="font-bold text-lg text-slate-900">
                      {format(new Date(ride.departureTime), "HH:mm", { timeZone: "Asia/Kolkata" } as any)}
                    </p>
                    <p className="text-slate-600 font-medium">{ride.source}</p>
                  </div>
                  <div>
                    <p className="font-bold text-lg text-slate-900">
                      {/* Rough estimate: +2 hours */}
                      {format(new Date(new Date(ride.departureTime).getTime() + 2 * 60 * 60 * 1000), "HH:mm")}
                    </p>
                    <p className="text-slate-600 font-medium">{ride.destination}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Driver & Price */}
            <div className="flex flex-row md:flex-col justify-between items-end border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 min-w-[140px]">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${ride.driver?.fullName}`} />
                  <AvatarFallback>{ride.driver?.fullName[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-slate-900">{ride.driver?.fullName}</p>
                  <div className="flex items-center text-xs text-slate-500">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400 mr-1" />
                    {ride.driver?.rating}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <p className="text-2xl font-bold text-primary">₹{ride.pricePerSeat}</p>
                <p className="text-sm text-slate-500">per seat</p>
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-4 text-sm text-slate-500">
             <div className="flex items-center gap-1.5">
               <Car className="w-4 h-4" />
               {ride.carModel}
             </div>
             <div className="flex items-center gap-1.5">
               <Armchair className="w-4 h-4" />
               {ride.availableSeats} seats left
             </div>
          </div>
        </div>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Booking</DialogTitle>
          <DialogDescription>
            You are booking a ride from {ride.source} to {ride.destination}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <span className="text-sm font-medium">Total Price (1 Seat)</span>
            <span className="text-xl font-bold text-primary">₹{ride.pricePerSeat}</span>
          </div>
          
          {!user ? (
            <div className="text-center text-sm text-red-500">
              You must be logged in to book a ride.
            </div>
          ) : (
            <div className="text-xs text-slate-500 text-center">
              By clicking Confirm, you agree to pay the driver upon meeting.
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={handleBook} disabled={isPending || !user}>
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Booking"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
