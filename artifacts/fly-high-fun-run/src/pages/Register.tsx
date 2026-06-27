import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useCreateParticipant } from "@workspace/api-client-react";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

const steps = [
  { id: 1, title: "Personal Info" },
  { id: 2, title: "Emergency" },
  { id: 3, title: "Category" },
  { id: 4, title: "Shirt Size" },
  { id: 5, title: "Payment" },
  { id: 6, title: "Waiver" },
];

const formSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("Valid email is required"),
  mobile: z.string().min(10, "Valid mobile number is required"),
  gender: z.string().min(1, "Gender is required"),
  birthday: z.string().min(1, "Birthday is required"),
  address: z.string().min(5, "Full address is required"),
  emergencyName: z.string().min(2, "Emergency contact name is required"),
  emergencyRelationship: z.string().min(2, "Relationship is required"),
  emergencyNumber: z.string().min(10, "Valid contact number is required"),
  category: z.string().min(1, "Category is required"),
  shirtSize: z.string().min(1, "Shirt size is required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  receiptUrl: z.string().optional(),
  waiverSigned: z.boolean().refine(val => val === true, "You must accept the waiver"),
});

export default function Register() {
  const [currentStep, setCurrentStep] = useState(1);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createParticipant = useCreateParticipant();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      email: "",
      mobile: "",
      gender: "",
      birthday: "",
      address: "",
      emergencyName: "",
      emergencyRelationship: "",
      emergencyNumber: "",
      category: "5KM",
      shirtSize: "M",
      paymentMethod: "GCash",
      waiverSigned: false,
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createParticipant.mutate({ data }, {
      onSuccess: (participant) => {
        toast({
          title: "Registration Successful!",
          description: "Welcome to Fly High For Charity.",
        });
        setLocation(`/participant/${participant.id}`);
      },
      onError: () => {
        toast({
          variant: "destructive",
          title: "Registration Failed",
          description: "Something went wrong. Please try again.",
        });
      }
    });
  };

  const nextStep = async () => {
    let fieldsToValidate: string[] = [];
    if (currentStep === 1) fieldsToValidate = ['fullName', 'email', 'mobile', 'gender', 'birthday', 'address'];
    if (currentStep === 2) fieldsToValidate = ['emergencyName', 'emergencyRelationship', 'emergencyNumber'];
    if (currentStep === 3) fieldsToValidate = ['category'];
    if (currentStep === 4) fieldsToValidate = ['shirtSize'];
    if (currentStep === 5) fieldsToValidate = ['paymentMethod'];

    const isValid = await form.trigger(fieldsToValidate as any);
    if (isValid) {
      setCurrentStep(s => Math.min(s + 1, 6));
    }
  };

  const prevStep = () => setCurrentStep(s => Math.max(s - 1, 1));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="mb-12">
            <h1 className="font-serif text-4xl font-bold text-foreground mb-4">Registration</h1>
            
            {/* Progress Bar */}
            <div className="relative pt-8">
              <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-white/10">
                <div 
                  style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }} 
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary transition-all duration-500"
                />
              </div>
              <div className="flex justify-between text-xs font-mono text-muted-foreground">
                {steps.map(s => (
                  <span key={s.id} className={s.id <= currentStep ? "text-primary" : ""}>
                    {s.title}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-card border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              
              {currentStep === 1 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 className="text-2xl font-bold mb-6 text-foreground">Personal Information</h2>
                  <div className="space-y-4">
                    <div>
                      <Label>Full Name</Label>
                      <Input {...form.register("fullName")} placeholder="Juan Dela Cruz" className="mt-1" />
                      {form.formState.errors.fullName && <p className="text-destructive text-sm mt-1">{form.formState.errors.fullName.message}</p>}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Email</Label>
                        <Input {...form.register("email")} type="email" placeholder="juan@example.com" className="mt-1" />
                      </div>
                      <div>
                        <Label>Mobile Number</Label>
                        <Input {...form.register("mobile")} placeholder="0917..." className="mt-1" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Birthday</Label>
                        <Input {...form.register("birthday")} type="date" className="mt-1" />
                      </div>
                      <div>
                        <Label>Gender</Label>
                        <select {...form.register("gender")} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 mt-1">
                          <option value="">Select Gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <Label>Address</Label>
                      <Input {...form.register("address")} placeholder="Batangas City..." className="mt-1" />
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 className="text-2xl font-bold mb-6 text-foreground">Emergency Contact</h2>
                  <div className="space-y-4">
                    <div>
                      <Label>Contact Name</Label>
                      <Input {...form.register("emergencyName")} placeholder="Maria Dela Cruz" className="mt-1" />
                    </div>
                    <div>
                      <Label>Relationship</Label>
                      <Input {...form.register("emergencyRelationship")} placeholder="Spouse / Parent" className="mt-1" />
                    </div>
                    <div>
                      <Label>Contact Number</Label>
                      <Input {...form.register("emergencyNumber")} placeholder="0917..." className="mt-1" />
                    </div>
                  </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 className="text-2xl font-bold mb-6 text-foreground">Race Category</h2>
                  <RadioGroup 
                    value={form.watch("category")} 
                    onValueChange={(val) => form.setValue("category", val)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                  >
                    {[
                      { id: "3KM", price: "₱500" },
                      { id: "5KM", price: "₱700" },
                      { id: "10KM", price: "₱900" },
                      { id: "VIP", price: "₱1,500" },
                    ].map(cat => (
                      <div key={cat.id} className="relative">
                        <RadioGroupItem value={cat.id} id={cat.id} className="peer sr-only" />
                        <Label 
                          htmlFor={cat.id}
                          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary cursor-pointer"
                        >
                          <span className="font-serif text-2xl font-bold mb-2">{cat.id}</span>
                          <span className="text-xl font-medium">{cat.price}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 className="text-2xl font-bold mb-6 text-foreground">Shirt Size</h2>
                  <RadioGroup 
                    value={form.watch("shirtSize")} 
                    onValueChange={(val) => form.setValue("shirtSize", val)}
                    className="grid grid-cols-3 gap-4"
                  >
                    {["XS", "S", "M", "L", "XL", "XXL"].map(size => (
                      <div key={size} className="relative">
                        <RadioGroupItem value={size} id={size} className="peer sr-only" />
                        <Label 
                          htmlFor={size}
                          className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary cursor-pointer font-bold text-lg"
                        >
                          {size}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </motion.div>
              )}

              {currentStep === 5 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 className="text-2xl font-bold mb-6 text-foreground">Payment Details</h2>
                  <RadioGroup 
                    value={form.watch("paymentMethod")} 
                    onValueChange={(val) => form.setValue("paymentMethod", val)}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
                  >
                    {["GCash", "Bank Transfer", "Cash"].map(method => (
                      <div key={method} className="relative">
                        <RadioGroupItem value={method} id={method} className="peer sr-only" />
                        <Label 
                          htmlFor={method}
                          className="flex items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary cursor-pointer font-medium"
                        >
                          {method}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>

                  <div className="bg-background/50 p-4 rounded-lg border border-white/5">
                    <p className="text-sm text-muted-foreground mb-4">
                      For GCash / Bank Transfer, please upload your receipt. If Cash, you can pay at the organizer's office.
                    </p>
                    <Label>Receipt URL (Optional)</Label>
                    <Input {...form.register("receiptUrl")} placeholder="https://..." className="mt-1" />
                  </div>
                </motion.div>
              )}

              {currentStep === 6 && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  <h2 className="text-2xl font-bold mb-6 text-foreground">Waiver & Release</h2>
                  <div className="h-48 overflow-y-auto bg-background/50 p-4 rounded-lg border border-white/5 text-sm text-muted-foreground mb-6">
                    <p>I know that running a road race is a potentially hazardous activity. I should not enter and run unless I am medically able and properly trained. I agree to abide by any decision of a race official relative to my ability to safely complete the run.</p>
                    <br />
                    <p>I assume all risks associated with running in this event including, but not limited to: falls, contact with other participants, the effects of the weather, traffic, and the conditions of the road, all such risks being known and appreciated by me.</p>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="waiver" 
                      checked={form.watch("waiverSigned")}
                      onCheckedChange={(checked) => form.setValue("waiverSigned", checked as boolean)}
                    />
                    <Label htmlFor="waiver" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      I have read, understand, and agree to the waiver
                    </Label>
                  </div>
                  {form.formState.errors.waiverSigned && <p className="text-destructive text-sm mt-2">{form.formState.errors.waiverSigned.message}</p>}
                </motion.div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6 border-t border-white/10 mt-8">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={prevStep} 
                  disabled={currentStep === 1 || createParticipant.isPending}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                
                {currentStep < 6 ? (
                  <Button type="button" onClick={nextStep}>
                    Next <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button type="submit" disabled={createParticipant.isPending}>
                    {createParticipant.isPending ? "Submitting..." : (
                      <>Submit Registration <CheckCircle2 className="w-4 h-4 ml-2" /></>
                    )}
                  </Button>
                )}
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
