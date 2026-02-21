import { useUser } from "@/hooks/use-auth";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, Star } from "lucide-react";

export default function Profile() {
  const { data: user, isLoading } = useUser();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          <h1 className="text-2xl font-bold">Your Profile</h1>
          
          <Card className="shadow-sm border-slate-100">
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${user.fullName}`} />
                  <AvatarFallback>{user.fullName[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle>{user.fullName}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    {user.rating} Rating • {user.role === 'driver' ? 'Driver' : 'Passenger'}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label>Full Name</Label>
                <Input defaultValue={user.fullName} readOnly className="bg-slate-50" />
              </div>
              <div className="grid gap-2">
                <Label>Email</Label>
                <Input defaultValue={user.email} readOnly className="bg-slate-50" />
              </div>
              <div className="grid gap-2">
                <Label>Phone</Label>
                <Input defaultValue={user.phone} readOnly className="bg-slate-50" />
              </div>
              
              <div className="pt-4">
                <Button disabled variant="outline">Edit Profile (Coming Soon)</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
