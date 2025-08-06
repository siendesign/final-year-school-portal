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
import { useDepartmentsForSelect } from "@/hooks/useDepartmentsForSelect";
import { useDepartments } from "@/hooks/useDepartment";
import { addTutorApi } from "@/controllers/tutor";

// const departments = [
//   "Mathematics",
//   "Physics",
//   "Chemistry",
//   "Biology",
//   "English Literature",
//   "History",
//   "Geography",
//   "Computer Science",
//   "Art",
//   "Music",
//   "Economics",
//   "Psychology",
// ];

// const subjects = [
//   "Mathematics",
//   "Advanced Mathematics",
//   "Statistics",
//   "Calculus",
//   "Physics",
//   "Advanced Physics",
//   "Applied Physics",
//   "Chemistry",
//   "Organic Chemistry",
//   "Biochemistry",
//   "Biology",
//   "English",
//   "Literature",
//   "Creative Writing",
//   "History",
//   "World History",
//   "Social Studies",
//   "Computer Science",
//   "Programming",
//   "Data Science",
//   "Art",
//   "Music",
//   "Economics",
//   "Psychology",
// ];

const qualifications = [
  "Bachelor's Degree",
  "Master's Degree",
  "PhD",
  "Professional Certificate",
  "Diploma",
];

interface AddTutorDialogProps {
  children: React.ReactNode;
}

export function AddTutorDialog({ children }: AddTutorDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [dateOfBirth, setDateOfBirth] = React.useState<Date>();
  const [hireDate, setHireDate] = React.useState<Date>();
  const [selectedSubjects, setSelectedSubjects] = React.useState<number[]>([]);
  const [selectedSpecializations, setSelectedSpecializations] = React.useState<
    string[]
  >([]);
  const [selectedDepartment, setSelectedDepartment] = React.useState<
    number | ""
  >("");

  const [selectedDptArr, setSelectedDptArr] = React.useState<[]>([]);

  const [selectedClass, setSelectedClass] = React.useState<number | "">("");
  const [classes, setClasses] = React.useState<any[]>([]);
  // const { departments, loading, error } = useDepartmentsForSelect();

  const [allDepartments, setAllDepartments] = React.useState<any[]>([]);
  const [dptClasses, setDptClasses] = React.useState<any[]>([]);

  const { departments, allClasses, loading, error } = useDepartments({
    includeClasses: true,
  });

  React.useEffect(() => {
    setAllDepartments(departments);
    console.log("All Departments:", departments);
  }, [departments]);

  console.log(departments);

  // Generic function to fetch an object by ID
  function fetchById<T extends { value: string | number }>(
    array: T[],
    value: string | number
  ): T | undefined {
    return array.find((item) => item.value === value);
  }

  const handleDepartmentChange = (value: string) => {
    // alert("Department changed to: " + value);
    console.log("Department changed to:", value);
    // console.log("selsectedDepartment", selectedDepartment);

    console.log(departments);

    const sDpt = fetchById(allDepartments, parseInt(value));

    setDptClasses(sDpt ? sDpt.classes : "");

    console.log("Selected Department by ID:", sDpt);
  };

  // Filter classes based on selected department
  const availableClasses = selectedDepartment
    ? allClasses.filter((cls) => cls.departmentId === selectedDepartment)
    : [];

  React.useEffect(() => {
    console.log("Selected Department:", selectedDepartment);
    console.log("Available Classes:", availableClasses);

    if (selectedDepartment) {
      setClasses(availableClasses);
    } else {
      setClasses(allClasses);
    }
  }, [selectedDepartment]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    
    const form = e.currentTarget;
    const formData = new FormData(form);
    
    const firstName = formData.get("firstName") as string;
    const lastName = formData.get("lastName") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const department = formData.get("department") as string;
    
    // const hireDate = formData.get("hireDate") as string;
    
    const sDpt = fetchById(allDepartments, parseInt(department))

    console.log("selected subject:", selectedSubjects);
    console.log("log formData", {
      firstName,
      lastName,
      email,
      phone,
      department: sDpt.name,
      departmentId: parseInt(department),
      classes: selectedSubjects,
    });

    try {
      const response = addTutorApi({
        firstName,
        lastName,
        email,
        phone,
        department: sDpt.name,
        departmentId: parseInt(department),
        classes: selectedSubjects,
      });

      console.log("API Response:", response);
    } catch (error) {
      console.error("Error creating tutor:", error);
      toast.error("Failed to add tutor. Please try again.");
      setIsLoading(false);
      return;
    }

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 2000));

    toast.success("Tutor added successfully!");
    setIsLoading(false);
    setOpen(false);

    // Reset form
    // e.currentTarget.reset();
    setDateOfBirth(undefined);
    setHireDate(undefined);
    setSelectedSubjects([]);
    setSelectedSpecializations([]);
  };


  const toggleSubject = (subject: number) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  };

  const toggleSpecialization = (specialization: string) => {
    setSelectedSpecializations((prev) =>
      prev.includes(specialization)
        ? prev.filter((s) => s !== specialization)
        : [...prev, specialization]
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Tutor</DialogTitle>
          <DialogDescription>
            Fill in the tutor information below. All fields marked with * are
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input id="phone" name="phone" type="tel" required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Hire Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !hireDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {hireDate ? hireDate.toLocaleDateString() : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={hireDate}
                    onSelect={setHireDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department *</Label>
              <Select
                name="department"
                required
                onValueChange={(value) => handleDepartmentChange(value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments &&
                    departments.map((dept) => (
                      <SelectItem key={dept.value} value={`${dept.value}`}>
                        {dept.name}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Subjects Teaching</Label>
            <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto border rounded-md p-3">
              {/* {JSON.stringify(dptClasses)} */}
              {dptClasses.length > 0 ? (
                dptClasses.map((subject) => (
                  <div
                    key={subject.value}
                    className="flex items-center space-x-2"
                  >
                    {JSON.stringify(subject.value, null, 2)}
                    <input
                      type="checkbox"
                      id={`class-${subject.value}`}
                      // checked={selectedClass === subject.value}
                      checked={selectedSubjects.includes(subject.value)}
                      onChange={() => toggleSubject(subject.value)}
                      className="rounded border-gray-300"
                    />
                    <Label
                      htmlFor={`class-${subject.value}`}
                      className="text-sm font-normal"
                    >
                      {subject.label}
                    </Label>
                  </div>
                ))
              ) : (
                <div className="text-gray-500">No subjects</div>
              )}
              {classes.map((subject) => (
                <div
                  key={subject.value}
                  className="flex items-center space-x-2"
                >
                  <input
                    type="checkbox"
                    id={`subject-${subject}`}
                    // checked={selectedSubjects.includes(subject.value)}
                    // onChange={() => toggleSubject(subject)}
                    className="rounded border-gray-300"
                  />
                  <Label
                    htmlFor={`subject-${subject}`}
                    className="text-sm font-normal"
                  >
                    {subject.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* <div className="space-y-2">
            <Label>Specializations</Label>
            <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto border rounded-md p-3">
              {subjects.map((specialization) => (
                <div
                  key={specialization}
                  className="flex items-center space-x-2"
                >
                  <input
                    type="checkbox"
                    id={`spec-${specialization}`}
                    checked={selectedSpecializations.includes(specialization)}
                    onChange={() => toggleSpecialization(specialization)}
                    className="rounded border-gray-300"
                  />
                  <Label
                    htmlFor={`spec-${specialization}`}
                    className="text-sm font-normal"
                  >
                    {specialization}
                  </Label>
                </div>
              ))}
            </div>
          </div> */}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add Tutor"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
