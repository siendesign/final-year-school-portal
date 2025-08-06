"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { log } from "util";
import { addStudentApi } from "@/controllers/students";

const subjects = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "History",
  "Geography",
  "Computer Science",
  "Art",
  "Music",
  "Economics",
  "Psychology",
];

interface AddStudentDialogProps {
  children: React.ReactNode;
}

export function AddStudentDialog({ children }: AddStudentDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [date, setDate] = React.useState<Date>();
  const [selectedSubjects, setSelectedSubjects] = React.useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const form = e.currentTarget;
      const formData = new FormData(form);

      const firstName = formData.get("firstName") as string;
      const lastName = formData.get("lastName") as string;
      const otherName = formData.get("otherName") as string;
      const email = formData.get("email") as string;
      const phone = formData.get("phone") as string;
      const password = "student@123"; // Default password, can be changed later

      console.log("Submitting student data:", formData);
      const { success, message, data, error, details } = await addStudentApi({
        firstName,
        lastName,
        otherName,
        email,
        phone,
        password,
      });

      if (!success) {
        console.error("Error adding student:", error, details);
        toast.error(`Failed to add student: ${error}`);
        return;
      }
      console.log("Student added successfully:", data);

      toast.success("Student added successfully!");

      form.reset(); // ✅ This works because form is HTMLFormElement
      setDate(undefined);
      setSelectedSubjects([]);
      setOpen(false);
    } catch (error) {
      toast.error("Something went wrong while submitting");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Student</DialogTitle>
          <DialogDescription>
            Fill in the student information below. All fields marked with * are
            required.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input id="firstName" name="firstName" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input id="lastName" name="lastName" required />
            </div>
            <div className="space-y-2 col-span-full">
              <Label htmlFor="otherName">Other Name</Label>
              <Input id="otherName" name="otherName" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input id="phone" name="phone" type="tel" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 col-span-full">
              <Label htmlFor="passowrd">Password *</Label>
              <Input
                id="password"
                name="passowrd"
                type="text"
                required
                defaultValue={"student@123"}
                disabled
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add Student"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
