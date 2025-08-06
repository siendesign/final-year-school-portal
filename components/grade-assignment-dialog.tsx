"use client";

import * as React from "react";
import {
  GraduationCapIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CourseResponse } from "@/app/app/tutor-dashboard/course/[id]/page";

interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  profileImage: string;
  currentGrade: number;
  finalGrade: string | null;
  assignments: {
    submitted: number;
    total: number;
    averageScore: number;
  };
  exams: {
    completed: number;
    total: number;
    averageScore: number;
  };
  participation: number;
  attendanceRate: number;
}

interface GradeScale {
  grade: string;
  min: number;
  max: number;
  gpa: number;
}

interface GradeAssignmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: CourseResponse["data"]["students"];
  gradeScale: GradeScale[];
  selectedStudentIds: string[];
  mode: "single" | "bulk";
}

interface GradeRecord {
  studentId: string;
  numericGrade: number;
  letterGrade: string;
  comments?: string;
}

export function GradeAssignmentDialog({
  open,
  onOpenChange,
  students,
  gradeScale,
  selectedStudentIds,
  mode,
}: GradeAssignmentDialogProps) {
  const [gradeRecords, setGradeRecords] = React.useState<
    Record<string, GradeRecord>
  >({});
  const [bulkGrade, setBulkGrade] = React.useState<string>("");
  const [bulkComments, setBulkComments] = React.useState<string>("");

  

  const selectedStudents = students.filter((student) =>
    selectedStudentIds.includes(String(student.studentId))
  );
  // console.log("selected student obj:", selectedStudents);

  React.useEffect(() => {
    // Initialize grade records for selected students
    const initialRecords: Record<string, GradeRecord> = {};
    selectedStudentIds.forEach((studentId) => {
      const student = students.find((s) => String(s.student.id) === studentId);
      if (student) {
        const letterGrade = getLetterGrade(Number(student.midtermGrade));
        initialRecords[studentId] = {
          studentId,
          numericGrade: Number(student.midtermGrade),
          letterGrade,
        };

        // console.log("initial grade records:", initialRecords);
      }
    });
    setGradeRecords(initialRecords);
  }, [selectedStudentIds, students]);

  const getLetterGrade = (numericGrade: number): string => {
    const grade = gradeScale.find(
      (g) => numericGrade >= g.min && numericGrade <= g.max
    );
    return grade?.grade || "F";
  };

  const updateNumericGrade = (studentId: string, numericGrade: number) => {
    const letterGrade = getLetterGrade(numericGrade);
    setGradeRecords((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        numericGrade,
        letterGrade,
      },
    }));
  };

  const updateLetterGrade = (studentId: string, letterGrade: string) => {
    const gradeInfo = gradeScale.find((g) => g.grade === letterGrade);
    const numericGrade = gradeInfo ? (gradeInfo.min + gradeInfo.max) / 2 : 0;
    setGradeRecords((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        numericGrade,
        letterGrade,
      },
    }));
  };

  const updateComments = (studentId: string, comments: string) => {
    setGradeRecords((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        comments,
      },
    }));
  };

  const applyBulkGrade = () => {
    if (!bulkGrade) {
      toast.error("Please select a grade to apply");
      return;
    }

    const gradeInfo = gradeScale.find((g) => g.grade === bulkGrade);
    const numericGrade = gradeInfo ? (gradeInfo.min + gradeInfo.max) / 2 : 0;

    const updatedRecords = { ...gradeRecords };
    selectedStudentIds.forEach((studentId) => {
      updatedRecords[studentId] = {
        ...updatedRecords[studentId],
        numericGrade,
        letterGrade: bulkGrade,
        comments: bulkComments || updatedRecords[studentId].comments,
      };
    });
    setGradeRecords(updatedRecords);
    toast.success(
      `Applied grade ${bulkGrade} to ${selectedStudentIds.length} students`
    );
  };

  const handleSaveGrades = async () => {
    // Here you would typically save the grade records to your backend
    const grades = Object.values(gradeRecords);

    const updateGradeData = {
      classId: selectedStudents[0].classId,
      studentId: selectedStudents[0].studentId,
      midtermGrade: grades[0].numericGrade,
      finalGrade: grades[0].letterGrade,
    };

    console.log("final update data:", updateGradeData);

    try {
      const response = fetch("/api/grades/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateGradeData),
      });
      console.log(response);
    } catch (error) {
      console.log(error);
    }

    toast.success(`Grades assigned for ${selectedStudentIds.length} students`);
    onOpenChange(false);
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getGradeTrend = (currentGrade: number, newGrade: number) => {
    const diff = newGrade - currentGrade;
    if (Math.abs(diff) < 1) return null;
    return diff > 0 ? "up" : "down";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Final Grades</DialogTitle>
          <DialogDescription>
            Assign final grades for {selectedStudentIds.length} selected
            student(s)
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Grade Scale Reference */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Grade Scale Reference</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {gradeScale.map((grade) => (
                  <div
                    key={grade.grade}
                    className="text-center p-2 border rounded"
                  >
                    <div className="font-medium">{grade.grade}</div>
                    <div className="text-xs text-muted-foreground">
                      {grade.min}-{grade.max}%
                    </div>
                    <div className="text-xs text-muted-foreground">
                      GPA: {grade.gpa}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Bulk Actions */}
          {mode === "bulk" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Bulk Grade Assignment
                </CardTitle>
                <CardDescription>
                  Apply the same grade to all selected students
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Letter Grade</Label>
                    <Select value={bulkGrade} onValueChange={setBulkGrade}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {gradeScale.map((grade) => (
                          <SelectItem key={grade.grade} value={grade.grade}>
                            {grade.grade} ({grade.min}-{grade.max}%)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Comments (Optional)</Label>
                    <Textarea
                      placeholder="Add comments for all students..."
                      value={bulkComments}
                      onChange={(e) => setBulkComments(e.target.value)}
                      className="min-h-[60px]"
                    />
                  </div>
                </div>
                <Button onClick={applyBulkGrade} variant="outline">
                  Apply to All Students
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Individual Student Grades */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Individual Grades</h3>
            <div className="grid gap-4">
              {selectedStudents.map((student) => {
                const record = gradeRecords[student.student.id];
                const trend = record
                  ? getGradeTrend(
                      Number(student.midtermGrade),
                      record.numericGrade
                    )
                  : null;
                return (
                  <Card key={student.student.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="uppercase">
                            {student.student.firstName.charAt(0)}
                            {student.student.lastName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium capitalize">
                                {student.student.firstName}{" "}
                                {student.student.lastName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {student.student.studentId}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">
                                  Current:
                                </span>
                                <span
                                  className={`font-medium ${getGradeColor(
                                    Number(student.midtermGrade)
                                  )}`}
                                >
                                  {/* {student.currentGrade.toFixed(1)}% */}
                                </span>
                              </div>
                              {student.finalGrade && (
                                <Badge variant="outline" className="mt-1">
                                  Final: {student.finalGrade}
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Student Performance Summary
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-3 bg-muted/50 rounded-lg">
                            <div className="text-center">
                              <div className="text-sm font-medium">
                                Assignments
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {student.assignments.submitted}/
                                {student.assignments.total}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Avg:{" "}
                                {student.assignments.averageScore.toFixed(1)}%
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-sm font-medium">Exams</div>
                              <div className="text-xs text-muted-foreground">
                                {student.exams.completed}/{student.exams.total}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Avg: {student.exams.averageScore.toFixed(1)}%
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="text-sm font-medium">
                                Participation
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {student.participation.toFixed(1)}/10
                              </div>
                              <Progress
                                value={student.participation * 10}
                                className="h-1 mt-1"
                              />
                            </div>
                            <div className="text-center">
                              <div className="text-sm font-medium">
                                Attendance
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {student.attendanceRate.toFixed(1)}%
                              </div>
                              <Progress
                                value={student.attendanceRate}
                                className="h-1 mt-1"
                              />
                            </div>
                          </div> */}

                          {/* Grade Assignment */}
                          <div className="grid gap-4 md:grid-cols-3">
                            <div className="space-y-2">
                              <Label>Numeric Grade (%)</Label>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="0.1"
                                  value={
                                    record?.numericGrade ||
                                    Number(student.midtermGrade)
                                  }
                                  onChange={(e) =>
                                    updateNumericGrade(
                                      String(student.studentId),
                                      Number.parseFloat(e.target.value) || 0
                                    )
                                  }
                                />
                                {trend && (
                                  <div className="flex items-center">
                                    {trend === "up" ? (
                                      <TrendingUpIcon className="h-4 w-4 text-green-600" />
                                    ) : (
                                      <TrendingDownIcon className="h-4 w-4 text-red-600" />
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <Label>Letter Grade</Label>
                              <Select
                                value={
                                  record?.letterGrade ||
                                  getLetterGrade(Number(student.midtermGrade))
                                }
                                onValueChange={(value) =>
                                  updateLetterGrade(
                                    String(student.studentId),
                                    value
                                  )
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {gradeScale.map((grade) => (
                                    <SelectItem
                                      key={grade.grade}
                                      value={grade.grade}
                                    >
                                      {grade.grade} ({grade.min}-{grade.max}%)
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="space-y-2">
                              <Label>Comments (Optional)</Label>
                              <Textarea
                                placeholder="Add comments..."
                                value={record?.comments || ""}
                                onChange={(e) =>
                                  updateComments(
                                    String(student.studentId),
                                    e.target.value
                                  )
                                }
                                className="min-h-[60px]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSaveGrades}>
            <GraduationCapIcon className="mr-2 h-4 w-4" />
            Save Grades
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
