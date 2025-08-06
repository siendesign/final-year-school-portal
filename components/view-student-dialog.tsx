"use client";

import * as React from "react";
import { CalendarIcon, MailIcon, PhoneIcon, UserIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

import type { studentSchema } from "./students-table";
import type { z } from "zod";

type Student = z.infer<typeof studentSchema>;

interface ViewStudentDialogProps {
  student: Student;
  children: React.ReactNode;
}

export function ViewStudentDialog({
  student,
  children,
}: ViewStudentDialogProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5" />
            {student.firstName} {student.lastName}
          </DialogTitle>
          <DialogDescription>Student ID: {student.studentId}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Badge
              variant={student.status === "Active" ? "default" : "secondary"}
              className={
                student.status === "Active"
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                  : ""
              }
            >
              {student.status}
            </Badge>
            <Badge variant="outline">Grade {student.grade}</Badge>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Contact Information
                </Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <MailIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{student.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {student.phone === null ? "N/A" : student.phone}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Personal Information
                </Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Born:{" "}
                      {student.dateOfBirth === null
                        ? "N/A"
                        : new Date(student.dateOfBirth).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Enrolled: </span>
                    {new Date(student.enrollmentDate).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Guardian Information
                </Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{student.guardian}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{student.guardianPhone}</span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Address
                </Label>
                <p className="mt-2 text-sm">{student.address}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-muted-foreground">
                  Address
                </Label>
                <p className="mt-2 text-sm">{student.address}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <Label className="text-sm font-medium text-muted-foreground">
              Subjects ({student.subjects.length})
            </Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {student.subjects.map((subject) => (
                <Badge key={subject} variant="outline">
                  {subject}
                </Badge>
              ))}
            </div>
          </div>
        </div>
        <div className="">{JSON.stringify(student, null, 2)}</div>
      </DialogContent>
    </Dialog>
  );
}
