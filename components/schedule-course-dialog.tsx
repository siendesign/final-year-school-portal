"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFormContext } from "react-hook-form";
import * as z from "zod";
import {
  BookOpen,
  Clock,
  GraduationCap,
  MapPin,
  Calendar,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { ClassWithDetails } from "@/app/app/course-scheduling/page";

const scheduleSchema = z.object({
  courseId: z.number().optional(),
  instructor: z.string().min(1, "Instructor is required").optional(),
  room: z.string().min(1, "Room is required").optional(),
  days: z
    .array(z.string())
    .min(1, "At least one day must be selected")
    .optional(),
  startTime: z.string().min(1, "Start time is required").optional(),
  endTime: z.string().min(1, "End time is required").optional(),
  semester: z.string().min(1, "Semester is required").optional(),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

interface TimeSlot {
  id: string;
  label: string;
  value: string;
}

interface Day {
  id: string;
  label: string;
  short: string;
}

interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  type: string;
  equipment: string[];
}

interface Instructor {
  id: string;
  name: string;
  department: string;
  email: string;
  maxHours: number;
}

interface ScheduleCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  course?: ClassWithDetails;
  timeSlots: TimeSlot[];
  days: Day[];
  rooms: Room[];
  instructors?: Instructor[];
}

const dayMap: Record<number, string> = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday",
};

export function ScheduleCourseDialog({
  open,
  onOpenChange,
  onSubmit,
  course,
  timeSlots,
  days,
  rooms,
  instructors,
}: ScheduleCourseDialogProps) {
  const [duration, setDuration] = React.useState<number>(0);
  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      courseId: course?.id || 0,
      instructor: course?.tutor?.firstName || "",
      room: "",
      days: [],
      startTime: "",
      endTime: "",
      semester: "Fall 2024",
    },
  });

  React.useEffect(() => {
    if (course) {
      // Calculate end time based on duration
      const startTime = "09:00";
      const startMinutes = timeToMinutes(startTime);
      const endMinutes = startMinutes;
      const endTime = minutesToTime(endMinutes);

      form.reset({
        courseId: course.id,
        instructor: course.tutor?.firstName,
        room: "",
        days: [],
        startTime: startTime,
        endTime: endTime,
        semester: "Fall 2024",
      });
    }
  }, [course, form]);

  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(":").map(Number);
    return hours * 60 + minutes;
  };

  const minutesToTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}`;
  };

  function getTimeFromISOString(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  const handleSubmit = (data: ScheduleFormValues) => {
    console.log(data);

    onSubmit(data);
    form.reset();
    onOpenChange(false);
  };

  const startTime = form.watch("startTime");
  const endTime = form.watch("endTime");

  React.useEffect(() => {
    if (!startTime || !endTime) return;

    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);

    let startMinutes = sh * 60 + sm;
    let endMinutes = eh * 60 + em;

    let diff = endMinutes - startMinutes;
    if (diff < 0) diff += 24 * 60; // handle overnight

    setDuration(diff);
  }, [startTime, endTime, form]);

  if (!course) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Schedule Course
          </DialogTitle>
          <DialogDescription>
            {/* Schedule {course.classCode} - {course.className} for the semester */}
          </DialogDescription>
          {/* <pre className="text-xs">
            {JSON.stringify(course.schedules, null, 2)}
          </pre> */}
        </DialogHeader>

        {/* Course Information */}
        <div className="bg-gray-50 rounded-lg p-4 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{course?.classCode}</span>
              <span className="text-muted-foreground">-</span>
              <span>{course?.className}</span>
            </div>
            <Badge variant="outline">{course?.credits} Credits</Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>Capacity: {course?.capacity}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span>Duration: {duration} minutes</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg p-4 border space-y-2">
          <h3 className="font-medium text-sm">Schedules</h3>
          {course.schedules?.map((schedule) => (
            <div key={schedule.id} className="text-sm  text-gray-500">
              {" "}
              <span className="capitalize">
                {dayMap[schedule.dayOfWeek]}
              </span>{" "}
              from {getTimeFromISOString(schedule.startTime)} to {getTimeFromISOString(schedule.endTime)}
            </div>
          ))}
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            {/* Room Selection */}
            <FormField
              control={form.control}
              name="room"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Room
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select room" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {rooms.map((room) => (
                        <SelectItem key={room.id} value={room.name}>
                          <div>
                            <div className="font-medium">{room.name}</div>
                            <div className="text-xs text-muted-foreground">
                              {room.building} • {room.capacity} capacity •{" "}
                              {room.type}
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Only showing rooms with capacity ≥ {course.capacity}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Days Selection */}
            <FormField
              control={form.control}
              name="days"
              render={() => (
                <FormItem>
                  <FormLabel>Days of the Week</FormLabel>
                  <div className="grid grid-cols-4 gap-2">
                    {days.slice(0, 7).map((day) => (
                      <FormField
                        key={day.id}
                        control={form.control}
                        name="days"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={day.id}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(day.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([
                                          ...(field.value || []),
                                          day.id,
                                        ])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== day.id
                                          )
                                        );
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal">
                                {day.short}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Time Selection */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2 mb-4">
                      <Clock className="h-4 w-4" />
                      Start Time
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select start time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot.id} value={slot.value}>
                            {slot.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="endTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select end time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeSlots.map((slot) => (
                          <SelectItem key={slot.id} value={slot.value}>
                            {slot.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Auto-calculated based on course duration
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Semester Selection */}
            <FormField
              control={form.control}
              name="semester"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Semester</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select semester" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Fall 2024">Fall 2024</SelectItem>
                      <SelectItem value="Spring 2025">Spring 2025</SelectItem>
                      <SelectItem value="Summer 2025">Summer 2025</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Schedule Course</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
