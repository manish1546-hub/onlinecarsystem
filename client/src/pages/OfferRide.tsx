import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useCreateRide } from "@/hooks/use-rides";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { insertRideSchema } from "@shared/schema";
import { Loader2, MapPin, Calculator, Car, DollarSign } from "lucide-react";

// Add coercion for numeric fields since inputs return strings
const rideSchema = insertRideSchema.extend({
  availableSeats: z.coerce.number().min(1, "Must have at least 1 seat"),
  carMileage: z.coerce.number().min(1, "Required for calculation"),
  pricePerSeat: z.coerce.number().min(0, "Price cannot be negative"),
  departureTime: z.coerce.date(),
});

type RideFormValues = z.infer<typeof rideSchema>;

export default function OfferRide() {
  const [, setLocation] = useLocation();
  const { mutateAsync: createRide, isPending } = useCreateRide();
  const [calculatedPrice, setCalculatedPrice] = useState<number | null>(null);

  const form = useForm<RideFormValues>({
    resolver: zodResolver(rideSchema),
    defaultValues: {
      source: "",
      destination: "",
      carModel: "",
      availableSeats: 3,
      carMileage: 0,
      pricePerSeat: 0,
    },
  });

  const watchMileage = form.watch("carMileage");

  // Mock price calculation effect
  useEffect(() => {
    if (watchMileage > 0) {
      // Mock calculation logic: Base fee + (Mileage * fuel factor)
      // In India, roughly ₹10-15 per km is common for carpooling
      const estimatedCost = (watchMileage * 12) + 100; 
      setCalculatedPrice(Math.round(estimatedCost));
    }
  }, [watchMileage]);

  const onSubmit = async (data: RideFormValues) => {
    try {
      await createRide(data);
      setLocation("/dashboard");
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900">Offer a Ride</h1>
            <p className="text-slate-500 mt-2">Fill in the details to publish your ride and start earning.</p>
          </div>

          <Card className="shadow-lg shadow-slate-200/50 border-slate-100">
            <CardHeader>
              <CardTitle>Ride Details</CardTitle>
              <CardDescription>Where are you heading?</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  
                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="source"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input placeholder="City or Address" className="pl-9 bg-slate-50" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="destination"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>To</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input placeholder="City or Address" className="pl-9 bg-slate-50" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="departureTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date & Time</FormLabel>
                          <FormControl>
                            <Input 
                              type="datetime-local" 
                              className="bg-slate-50" 
                              {...field} 
                              value={field.value instanceof Date && !isNaN(field.value.getTime()) ? new Date(field.value.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 16) : field.value || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val) {
                                  const date = new Date(val);
                                  // Adjust back from IST to UTC for storage
                                  field.onChange(new Date(date.getTime() - 5.5 * 60 * 60 * 1000));
                                } else {
                                  field.onChange(null);
                                }
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="carModel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Car Model</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Car className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                              <Input placeholder="e.g. Toyota Camry" className="pl-9 bg-slate-50" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-6">
                    <FormField
                      control={form.control}
                      name="availableSeats"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Seats</FormLabel>
                          <FormControl>
                            <Input type="number" min="1" max="8" className="bg-slate-50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="carMileage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Car Mileage (MPG)</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="25" className="bg-slate-50" {...field} />
                          </FormControl>
                          <FormDescription className="text-xs">Used for cost estimation</FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="pricePerSeat"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (₹)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <span className="absolute left-3 top-3 h-4 w-4 text-muted-foreground font-bold">₹</span>
                              <Input type="number" className="pl-9 bg-slate-50" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Dynamic Price Preview */}
                  {calculatedPrice !== null && (
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-center gap-4">
                      <div className="bg-blue-100 p-2 rounded-full">
                        <Calculator className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-blue-900">Recommended Price Range</p>
                        <p className="text-xs text-blue-700">Based on your car's mileage, a fair price is around <span className="font-bold">₹{calculatedPrice} - ₹{calculatedPrice + 50}</span> per seat.</p>
                      </div>
                    </div>
                  )}

                  <div className="pt-4">
                    <Button type="submit" size="lg" className="w-full text-lg shadow-lg hover:shadow-xl" disabled={isPending}>
                      {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Publish Ride"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
