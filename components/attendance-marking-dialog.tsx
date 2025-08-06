"use client";

import * as React from "react";
import { CalendarIcon, CheckIcon, ClockIcon, XIcon } from "lucide-react";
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
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import {
  AttendanceRecordList,
  CourseResponse,
} from "@/app/app/tutor-dashboard/course/[id]/page";

interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  profileImage: string;
  attendanceRate: number;
}

interface AttendanceSession {
  id: string;
  date: string;
  topic: string;
  type: string;
  duration: number;
  isCompleted: boolean;
}

interface AttendanceMarkingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  students: CourseResponse["data"]["students"];
  sessions: AttendanceRecordList | null;
  selectedStudentIds: string[];
  tutor: number | null;
}

// Attendance enums matching your Prisma schema
const AttendanceStatus = {
  PRESENT: "PRESENT",
  ABSENT: "ABSENT",
  LATE: "LATE",
  EXCUSED: "EXCUSED",
  PARTIAL: "PARTIAL",
} as const;

const AttendanceType = {
  CLASS: "CLASS",
  TUTORING_SESSION: "TUTORING_SESSION",
  EXAM: "EXAM",
  LAB_SESSION: "LAB_SESSION",
  WORKSHOP: "WORKSHOP",
  FIELD_TRIP: "FIELD_TRIP",
  ONLINE_SESSION: "ONLINE_SESSION",
  MAKEUP_SESSION: "MAKEUP_SESSION",
} as const;

type AttendanceStatusType =
  (typeof AttendanceStatus)[keyof typeof AttendanceStatus];
type AttendanceTypeType = (typeof AttendanceType)[keyof typeof AttendanceType];

interface AttendanceRecord {
  studentId: number;
  status: AttendanceStatusType;
  classId?: number;
  tutorId?: number | null;
  notes?: string;
  date: string;
  type: AttendanceTypeType;
  markedBy?: string;
}

// Attendance API functions
async function createAttendance(attendanceData: AttendanceRecord) {
  try {
    const response = await fetch("/api/attendance", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(attendanceData),
    });

    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Failed to create attendance");
    }

    return data.data;
  } catch (error) {
    console.error("Error creating attendance:", error);
    throw error;
  }
}

// Define proper types for better type safety
type SuccessResult = {
  success: true;
  data: any; // Replace 'any' with your actual return type from createAttendance
  originalIndex: number;
};

type ErrorResult = {
  success: false;
  error: string;
  originalIndex: number;
  record: AttendanceRecord;
};

type ProcessingResult = SuccessResult | ErrorResult;

interface ProgressInfo {
  processed: number;
  total: number;
  currentRecord?: AttendanceRecord;
  error?: string;
}

interface BulkAttendanceOptions {
  batchSize?: number;
  onProgress?: (progress: ProgressInfo) => void;
  continueOnError?: boolean;
}

interface BulkAttendanceReturn {
  total: number;
  successful: number;
  failed: number;
  results: any[]; // Replace with your actual return type
  errors: ErrorResult[];
  summary: string;
}

async function createBulkAttendance(
  attendanceRecords: AttendanceRecord[],
  options: BulkAttendanceOptions = {}
): Promise<BulkAttendanceReturn> {
  const { batchSize = 5, onProgress, continueOnError = true } = options;

  if (!Array.isArray(attendanceRecords) || attendanceRecords.length === 0) {
    throw new Error("attendanceRecords must be a non-empty array");
  }

  const results: ProcessingResult[] = [];
  let processed = 0;

  // Process records in batches
  for (let i = 0; i < attendanceRecords.length; i += batchSize) {
    const batch = attendanceRecords.slice(i, i + batchSize);

    // Process batch concurrently
    const batchPromises = batch.map(
      async (record, index): Promise<ProcessingResult> => {
        try {
          const result = await createAttendance(record);
          processed++;

          if (onProgress) {
            onProgress({
              processed,
              total: attendanceRecords.length,
              currentRecord: record,
            });
          }

          return {
            success: true,
            data: result,
            originalIndex: i + index,
          } as SuccessResult;
        } catch (error) {
          processed++;
          const errorInfo: ErrorResult = {
            success: false,
            error: error instanceof Error ? error.message : "Unknown error",
            originalIndex: i + index,
            record: record,
          };

          if (onProgress) {
            onProgress({
              processed,
              total: attendanceRecords.length,
              currentRecord: record,
              error: errorInfo.error,
            });
          }

          if (!continueOnError) {
            throw error;
          }

          return errorInfo;
        }
      }
    );

    // Wait for current batch to complete
    const batchResults = await Promise.all(batchPromises);
    results.push(...batchResults);

    // Small delay between batches
    if (i + batchSize < attendanceRecords.length) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  // Use type guards to properly filter results
  const successful = results.filter((r): r is SuccessResult => r.success);
  const failed = results.filter((r): r is ErrorResult => !r.success);

  return {
    total: attendanceRecords.length,
    successful: successful.length,
    failed: failed.length,
    results: successful.map((r) => r.data), // Now TypeScript knows r.data exists
    errors: failed,
    summary: `Successfully created ${successful.length}/${attendanceRecords.length} attendance records`,
  };
}

export function AttendanceMarkingDialog({
  open,
  onOpenChange,
  students,
  sessions,
  selectedStudentIds,
  tutor,
}: AttendanceMarkingDialogProps) {
  const [selectedSession, setSelectedSession] = React.useState<string>("");
  const [attendanceRecords, setAttendanceRecords] = React.useState<
    Record<string, Partial<AttendanceRecord>>
  >({});
  const [bulkStatus, setBulkStatus] = React.useState<AttendanceStatusType>(
    AttendanceStatus.PRESENT
  );
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [progress, setProgress] = React.useState({ processed: 0, total: 0 });

  const selectedStudents = students.filter((student) =>
    selectedStudentIds.includes(String(student.studentId))
  );

  React.useEffect(() => {
    // Initialize attendance records for selected students
    const initialRecords: Record<string, Partial<AttendanceRecord>> = {};
    selectedStudentIds.forEach((studentId) => {
      initialRecords[studentId] = {
        studentId: parseInt(studentId),
        status: AttendanceStatus.PRESENT,
        type: AttendanceType.CLASS,
        date: new Date().toISOString(),
        tutorId: tutor,
      };
    });
    setAttendanceRecords(initialRecords);
  }, [selectedStudentIds]);

  const updateAttendanceStatus = (
    studentId: string,
    status: AttendanceStatusType
  ) => {
    const selectedStudent = students.find(
      (s) => String(s.studentId) === studentId
    );

    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status,
        classId: selectedStudent?.classId,
        tutorId: tutor || undefined,
      },
    }));
  };

  const updateAttendanceNotes = (studentId: string, notes: string) => {
    setAttendanceRecords((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        notes,
      },
    }));
  };

  const applyBulkStatus = () => {
    const updatedRecords = { ...attendanceRecords };
    selectedStudentIds.forEach((studentId) => {
      updatedRecords[studentId] = {
        ...updatedRecords[studentId],
        status: bulkStatus,
      };
    });
    setAttendanceRecords(updatedRecords);
    toast.success(
      `Applied ${bulkStatus} status to ${selectedStudentIds.length} students`
    );
  };

  // Add validation function at the top of your file
function validateAttendanceRecord(record: AttendanceRecord): string[] {
  const errors: string[] = [];
  
  if (!record.studentId) errors.push('studentId');
  if (!record.date) errors.push('date');
  if (!record.status) errors.push('status');
  if (!record.type) errors.push('type');
  
  return errors;
}

  // Replace your handleSaveAttendance function with this fixed version:
const handleSaveAttendance = async () => {
  // Validate that a session is selected
  

  setIsSubmitting(true);
  setProgress({ processed: 0, total: selectedStudentIds.length });

  try {
    // Convert records to the required format with proper validation
    const attendanceList: AttendanceRecord[] = Object.entries(attendanceRecords)
      .map(([studentId, record]) => {
        // Find the student to get classId
        const student = students.find(s => String(s.studentId) === studentId);
        
        return {
          studentId: parseInt(studentId), // Ensure it's a number
          status: record.status || AttendanceStatus.PRESENT,
          classId: student?.classId || undefined,
          tutorId: tutor || null,
          notes: record.notes || undefined,
          date: new Date().toISOString(), // Convert to proper DateTime
          type: AttendanceType.CLASS,
          markedBy: `tutor-${tutor}`,
        };
      });

    // Validate all records before submitting
    console.log("Validating attendance records...");
    let hasErrors = false;
    
    attendanceList.forEach((record, index) => {
      const errors = validateAttendanceRecord(record);
      if (errors.length > 0) {
        console.error(`Record ${index} validation errors:`, errors, record);
        hasErrors = true;
      }
    });

    if (hasErrors) {
      toast.error("Some attendance records are invalid. Check console for details.");
      return;
    }

    console.log("Submitting attendance records:", attendanceList);

    const result = await createBulkAttendance(attendanceList, {
      batchSize: 3,
      onProgress: (progressInfo) => {
        setProgress({
          processed: progressInfo.processed,
          total: progressInfo.total,
        });
      },
      continueOnError: true,
    });

    console.log("Bulk attendance result:", result);

    if (result.successful > 0) {
      toast.success(result.summary);
    }

    if (result.failed > 0) {
      toast.error(
        `${result.failed} records failed. Check console for details.`
      );
      console.error("Failed records:", result.errors);
    }

    // Close dialog on success
    if (result.failed === 0) {
      onOpenChange(false);
    }
  } catch (error) {
    console.error("Error saving attendance:", error);
    toast.error("Failed to save attendance. Please try again.");
  } finally {
    setIsSubmitting(false);
    setProgress({ processed: 0, total: 0 });
  }
};

// Also update your useEffect to ensure proper initialization:
React.useEffect(() => {
  // Initialize attendance records for selected students
  const initialRecords: Record<string, Partial<AttendanceRecord>> = {};
  selectedStudentIds.forEach((studentId) => {
    const student = students.find(s => String(s.studentId) === studentId);
    initialRecords[studentId] = {
      studentId: parseInt(studentId),
      status: AttendanceStatus.PRESENT,
      type: AttendanceType.CLASS,
      date: new Date().toISOString(),
      tutorId: tutor,
      classId: student?.classId,
    };
  });
  setAttendanceRecords(initialRecords);
}, [selectedStudentIds, students, tutor]);

  const getStatusColor = (status: AttendanceStatusType) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case AttendanceStatus.ABSENT:
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case AttendanceStatus.LATE:
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case AttendanceStatus.EXCUSED:
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case AttendanceStatus.PARTIAL:
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status: AttendanceStatusType) => {
    switch (status) {
      case AttendanceStatus.PRESENT:
        return <CheckIcon className="h-4 w-4" />;
      case AttendanceStatus.ABSENT:
        return <XIcon className="h-4 w-4" />;
      case AttendanceStatus.LATE:
        return <ClockIcon className="h-4 w-4" />;
      case AttendanceStatus.EXCUSED:
        return <CalendarIcon className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const progressPercentage =
    progress.total > 0 ? (progress.processed / progress.total) * 100 : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Mark Attendance</DialogTitle>
          <DialogDescription>
            Mark attendance for {selectedStudentIds.length} selected student(s)
          </DialogDescription>
        </DialogHeader>

        {/* Progress Bar */}
        {isSubmitting && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Processing attendance...</span>
              <span>
                {progress.processed}/{progress.total}
              </span>
            </div>
            <Progress value={progressPercentage} className="w-full" />
          </div>
        )}

        <div className="space-y-6">
          {/* Session Selection */}
          <div className="space-y-2">
            <Label htmlFor="session">Select Session *</Label>
            <Select value={selectedSession} onValueChange={setSelectedSession}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a session to mark attendance" />
              </SelectTrigger>
              <SelectContent>
                {sessions ? (
                  sessions.map((session, index) => ( 
                    <SelectItem key={index} value={session.date}>
                      <div className="flex items-center gap-2">
                        <span>{session.date}</span>
                        <span>•</span>
                        <span>{session.class.className}</span>
                        <Badge variant="outline">
                          {session.class.classCode}
                        </Badge>
                      </div>
                    </SelectItem>
                  ))
                ) : (
                  <div className="w-full text-center p-2 text-sm text-gray-500">
                    No sessions yet.
                  </div>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Bulk Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bulk Actions</CardTitle>
              <CardDescription>
                Apply the same attendance status to all selected students
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Select
                  value={bulkStatus}
                  onValueChange={(value) =>
                    setBulkStatus(value as AttendanceStatusType)
                  }
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={AttendanceStatus.PRESENT}>
                      Present
                    </SelectItem>
                    <SelectItem value={AttendanceStatus.ABSENT}>
                      Absent
                    </SelectItem>
                    <SelectItem value={AttendanceStatus.LATE}>Late</SelectItem>
                    <SelectItem value={AttendanceStatus.EXCUSED}>
                      Excused
                    </SelectItem>
                    <SelectItem value={AttendanceStatus.PARTIAL}>
                      Partial
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  onClick={applyBulkStatus}
                  variant="outline"
                  disabled={isSubmitting}
                >
                  Apply to All
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Individual Student Attendance */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Individual Attendance</h3>
            <div className="grid gap-4">
              {selectedStudents.map((student) => {
                const record = attendanceRecords[student.studentId];
                return (
                  <Card key={student.studentId}>
                    <CardContent className="pt-4">
                      <div className="flex items-start gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="uppercase">
                            {student.student.firstName.charAt(0)}
                            {student.student.lastName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium capitalize">
                                {student.student.firstName}{" "}
                                {student.student.lastName}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {student.student.studentId} • 40% attendance
                                rate
                              </div>
                            </div>
                            <Badge
                              className={getStatusColor(
                                record?.status || AttendanceStatus.PRESENT
                              )}
                              variant="secondary"
                            >
                              {getStatusIcon(
                                record?.status || AttendanceStatus.PRESENT
                              )}
                              <span className="ml-1 capitalize">
                                {record?.status?.toLowerCase() || "present"}
                              </span>
                            </Badge>
                          </div>
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <Label>Attendance Status</Label>
                              <RadioGroup
                                value={
                                  record?.status || AttendanceStatus.PRESENT
                                }
                                onValueChange={(value) =>
                                  updateAttendanceStatus(
                                    String(student.studentId),
                                    value as AttendanceStatusType
                                  )
                                }
                                className="flex gap-4 flex-wrap"
                                disabled={isSubmitting}
                              >
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value={AttendanceStatus.PRESENT}
                                    id={`${student.studentId}-present`}
                                  />
                                  <Label
                                    htmlFor={`${student.studentId}-present`}
                                  >
                                    Present
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value={AttendanceStatus.ABSENT}
                                    id={`${student.studentId}-absent`}
                                  />
                                  <Label
                                    htmlFor={`${student.studentId}-absent`}
                                  >
                                    Absent
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value={AttendanceStatus.LATE}
                                    id={`${student.studentId}-late`}
                                  />
                                  <Label htmlFor={`${student.studentId}-late`}>
                                    Late
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value={AttendanceStatus.EXCUSED}
                                    id={`${student.studentId}-excused`}
                                  />
                                  <Label
                                    htmlFor={`${student.studentId}-excused`}
                                  >
                                    Excused
                                  </Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <RadioGroupItem
                                    value={AttendanceStatus.PARTIAL}
                                    id={`${student.studentId}-partial`}
                                  />
                                  <Label
                                    htmlFor={`${student.studentId}-partial`}
                                  >
                                    Partial
                                  </Label>
                                </div>
                              </RadioGroup>
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`${student.studentId}-notes`}>
                                Notes (Optional)
                              </Label>
                              <Textarea
                                id={`${student.studentId}-notes`}
                                placeholder="Add any notes about this student's attendance..."
                                value={record?.notes || ""}
                                onChange={(e) =>
                                  updateAttendanceNotes(
                                    String(student.studentId),
                                    e.target.value
                                  )
                                }
                                className="min-h-[60px]"
                                disabled={isSubmitting}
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
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button onClick={handleSaveAttendance} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Attendance"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
