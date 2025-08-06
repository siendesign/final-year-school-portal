"use client";

import * as React from "react";
import {
  AlertTriangleIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  UserIcon,
  UsersIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Course {
  value?: number;
  label?: string;
  enrolled: number;
  capacity: number;
  id: string;
  name: string;
  classCode: string;
  credits: number;
  instructor: string;
  description: string;
  prerequisites: string[];
  schedule: Array<{
    day: string;
    time: string;
    room: string;
  }>;
  semester: string;
  department: string;
  level: string;
  programs: string[];
}

interface CourseSelectionProps {
  courses: any[];
  selectedProgram: string;
  selectedCourses: string[];
  onCoursesChange: (courseIds: string[]) => void;
  onNext: () => void;
  onBack: () => void;
}

export function CourseSelection({
  courses,
  selectedProgram,
  selectedCourses,
  onCoursesChange,
  onNext,
  onBack,
}: CourseSelectionProps) {
  const [conflicts, setConflicts] = React.useState<string[]>([]);

  // Filter courses based on selected program
  // const availableCourses = courses.filter((course) =>
  //   course.programs.includes(selectedProgram)
  // );

  // Group courses by level
  // const beginnerCourses = availableCourses.filter(
  //   (course) => course.level === "Beginner"
  // );
  // const intermediateCourses = availableCourses.filter(
  //   (course) => course.level === "Intermediate"
  // );
  // const advancedCourses = availableCourses.filter(
  //   (course) => course.level === "Advanced"
  // );

  // Check for schedule conflicts
  React.useEffect(() => {
    console.log("c:", courses);

    const selectedCourseData = courses.filter((course) =>
      selectedCourses.includes(String(course.value))
    );
    const newConflicts: string[] = [];

    // for (let i = 0; i < selectedCourseData.length; i++) {
    //   for (let j = i + 1; j < selectedCourseData.length; j++) {
    //     const course1 = selectedCourseData[i];
    //     const course2 = selectedCourseData[j];

    //     // Check if any schedule slots conflict
    //     const hasConflict = course1.schedule.some((slot1) =>
    //       course2.schedule.some(
    //         (slot2) => slot1.day === slot2.day && slot1.time === slot2.time
    //       )
    //     );

    //     if (hasConflict) {
    //       if (!newConflicts.includes(course1.id)) newConflicts.push(course1.id);
    //       if (!newConflicts.includes(course2.id)) newConflicts.push(course2.id);
    //     }
    //   }
    // }

    setConflicts(newConflicts);
  }, [selectedCourses, courses]);

  const handleCourseToggle = (courseId: string) => {
    const newSelection = selectedCourses.includes(courseId)
      ? selectedCourses.filter((id) => id !== courseId)
      : [...selectedCourses, courseId];

    onCoursesChange(newSelection);
  };

  const canEnrollInCourse = (course: Course) => {
    // Check if course is full
    if (course.enrolled >= course.capacity) return false;

    // Check prerequisites
    if (course.prerequisites.length > 0) {
      // For this demo, we'll assume students can enroll in courses with prerequisites
      // In a real app, you'd check if they've completed the prerequisites
      return true;
    }

    return true;
  };

  const getEnrollmentStatus = (course: Course) => {
    const percentage = (course.enrolled / course.capacity) * 100;
    if (percentage >= 90)
      return { status: "Almost Full", color: "text-red-600" };
    if (percentage >= 70)
      return { status: "Filling Up", color: "text-yellow-600" };
    return { status: "Available", color: "text-green-600" };
  };

  const totalCredits = selectedCourses.reduce((total, courseId) => {
    const course = courses.find((c) => String(c.value) === courseId);
    return total + (course?.credits || 0);
  }, 0);

  const CourseCard = ({ course }: { course: Course }) => {
    const isSelected = selectedCourses.includes(String(course.value));
    // const canEnroll = canEnrollInCourse(course);
    const hasConflict = conflicts.includes(course.id);
    const enrollmentStatus = getEnrollmentStatus(course);
    const enrollmentPercentage =
      (course.enrolled / course.capacity) * 100;

    return (
      <Card
        className={`relative ${
          isSelected ? "border-primary bg-primary/5" : ""
        } ${hasConflict ? "border-red-500" : ""}`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() =>
                    handleCourseToggle(String(course.value))
                  }
                  // disabled={!canEnroll && !isSelected}
                />
                <CardTitle className="text-base">{course.label}</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {course.classCode}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {course.credits} Credits
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {course.level}
                </Badge>
              </div>
            </div>
            {hasConflict && (
              <AlertTriangleIcon className="h-5 w-5 text-red-500" />
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{course.description}</p>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <UserIcon className="h-4 w-4 text-muted-foreground" />
              <span>{course.semester}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <UsersIcon className="h-4 w-4 text-muted-foreground" />
              <span>
                {course.enrolled}/{course.capacity} enrolled
              </span>
              <span className={`font-medium ${enrollmentStatus.color}`}>
                ({enrollmentStatus.status})
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>Enrollment</span>
              <span>{enrollmentPercentage.toFixed(0)}%</span>
            </div>
            <Progress value={enrollmentPercentage} className="h-2" />
          </div>

          {/* <div className="space-y-2">
            <div className="text-sm font-medium">Schedule:</div>
            {course.schedule.map((slot, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <CalendarIcon className="h-3 w-3" />
                <span>{slot.day}</span>
                <ClockIcon className="h-3 w-3" />
                <span>{slot.time}</span>
                <MapPinIcon className="h-3 w-3" />
                <span>{slot.room}</span>
              </div>
            ))}
          </div> */}

          {/* {course.prerequisites.length > 0 && (
            <div className="space-y-1">
              <div className="text-sm font-medium">Prerequisites:</div>
              <div className="flex flex-wrap gap-1">
                {course.prerequisites.map((prereq) => (
                  <Badge key={prereq} variant="outline" className="text-xs">
                    {prereq}
                  </Badge>
                ))}
              </div>
            </div>
          )} */}
          {/* 
          {!canEnroll && !isSelected && (
            <Alert>
              <AlertTriangleIcon className="h-4 w-4" />
              <AlertDescription className="text-sm">
                This course is currently full or you don't meet the
                prerequisites.
              </AlertDescription>
            </Alert>
          )} */}
        </CardContent>
      </Card>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Select Your Courses</CardTitle>
        <CardDescription>
          Choose the courses you want to enroll in for this semester. You can
          add or drop courses later during the add/drop period.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary */}
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div className="space-y-1">
            <div className="font-medium">
              Selected Courses: {selectedCourses.length}
            </div>
            <div className="text-sm text-muted-foreground">
              Total Credits: {totalCredits}
            </div>
          </div>
          {conflicts.length > 0 && (
            <Alert className="w-auto">
              <AlertTriangleIcon className="h-4 w-4" />
              <AlertDescription className="text-sm">
                {conflicts.length} schedule conflict(s) detected
              </AlertDescription>
            </Alert>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {courses.length > 0 &&
            courses.map((course) => (
              <CourseCard key={course.value} course={course} />
            ))}
        </div>

        {/* Course Tabs */}
        {/* <Tabs defaultValue="beginner" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="beginner">Beginner ({beginnerCourses.length})</TabsTrigger>
            <TabsTrigger value="intermediate">Intermediate ({intermediateCourses.length})</TabsTrigger>
            <TabsTrigger value="advanced">Advanced ({advancedCourses.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="beginner" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {beginnerCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="intermediate" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {intermediateCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="advanced" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {advancedCourses.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          </TabsContent>
        </Tabs> */}

        <div className="flex justify-between">
          <Button variant="outline" onClick={onBack}>
            Back
          </Button>
          <Button onClick={onNext} disabled={selectedCourses.length === 0}>
            Continue to Review
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
