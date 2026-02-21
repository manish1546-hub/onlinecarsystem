import { useUser, useLogout } from "@/hooks/use-auth";
import { useBookings } from "@/hooks/use-rides";
import Navbar from "@/components/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Car, Calendar, MapPin, User, LogOut } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: logout } = useLogout();
  const { data: bookings, isLoading: bookingsLoading } = useBookings();

  if (userLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <p>Please log in to view your dashboard.</p>
        <Link href="/login"><Button>Log In</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          
          {/* Sidebar */}
          <aside className="w-full md:w-64 space-y-6">
            <Card className="shadow-sm border-slate-100 text-center p-6">
              <div className="flex flex-col items-center">
                <Avatar className="h-20 w-20 mb-4 ring-4 ring-blue-50">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.fullName}`} />
                  <AvatarFallback>{user.fullName[0]}</AvatarFallback>
                </Avatar>
                <h2 className="font-bold text-xl">{user.fullName}</h2>
                <Badge variant="secondary" className="mt-2 capitalize">{user.role}</Badge>
                
                <div className="mt-6 w-full space-y-2">
                  <Button variant="outline" className="w-full justify-start" asChild>
                    <Link href="/profile">
                      <User className="mr-2 h-4 w-4" /> Edit Profile
                    </Link>
                  </Button>
                  <Button variant="ghost" className="w-full justify-start text-destructive hover:text-destructive hover:bg-red-50" onClick={() => logout()}>
                    <LogOut className="mr-2 h-4 w-4" /> Log Out
                  </Button>
                </div>
              </div>
            </Card>

            {user.role === 'driver' && (
              <Card className="bg-primary text-primary-foreground shadow-lg shadow-primary/20 border-none">
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-2">Offer a Ride</h3>
                  <p className="text-blue-100 text-sm mb-4">Going somewhere? Share your ride and save costs.</p>
                  <Link href="/offer-ride">
                    <Button variant="secondary" className="w-full text-primary font-bold shadow-sm">Publish Ride</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

            <Tabs defaultValue="bookings" className="space-y-6">
              <TabsList className="bg-white p-1 shadow-sm border border-slate-100">
                <TabsTrigger value="bookings">My Bookings</TabsTrigger>
                {user.role === 'driver' && <TabsTrigger value="rides">My Offered Rides</TabsTrigger>}
              </TabsList>

              <TabsContent value="bookings" className="space-y-4">
                {bookingsLoading ? (
                  <Loader2 className="animate-spin" />
                ) : bookings && bookings.length > 0 ? (
                  bookings.map((booking: any) => (
                    <BookingCard key={booking.id} booking={booking} />
                  ))
                ) : (
                  <div className="text-center py-12 bg-white rounded-xl border border-slate-100 border-dashed">
                    <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="font-medium text-slate-900">No bookings yet</h3>
                    <p className="text-slate-500 mb-4">You haven't booked any rides yet.</p>
                    <Link href="/search">
                      <Button>Find a Ride</Button>
                    </Link>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="rides">
                <div className="text-center py-12 bg-white rounded-xl border border-slate-100 border-dashed">
                   <p className="text-slate-500">Ride history feature coming soon.</p>
                </div>
              </TabsContent>
            </Tabs>
          </main>
        </div>
      </div>
    </div>
  );
}

function BookingCard({ booking }: { booking: any }) {
  if (!booking.ride) return null;
  
  return (
    <Card className="shadow-sm hover:shadow-md transition-shadow border-slate-100">
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-50 rounded-lg text-primary">
              <Car className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-lg">{booking.ride.source} <span className="text-slate-400">→</span> {booking.ride.destination}</h3>
              </div>
              <p className="text-slate-500 text-sm flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" /> 
                {new Date(booking.ride.departureTime).toLocaleString('en-IN', { 
                  timeZone: 'Asia/Kolkata',
                  dateStyle: 'medium',
                  timeStyle: 'short'
                })}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <Badge variant={booking.status === 'confirmed' ? "default" : "secondary"}>
              {booking.status}
            </Badge>
            <div className="text-right">
              <p className="font-bold text-lg">₹{booking.ride.pricePerSeat}</p>
              <p className="text-xs text-slate-500">1 seat</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
