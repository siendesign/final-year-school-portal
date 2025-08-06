"use client"

import * as React from "react"
import {
  CalendarIcon,
  GraduationCapIcon,
  MailIcon,
  PhoneIcon,
  StarIcon,
  UserIcon,
  UsersIcon,
  DollarSignIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"

import type { tutorSchema, TutorSchema } from "./tutors-table"
import type { z } from "zod"

type Tutor = z.infer<typeof TutorSchema>

interface ViewTutorDialogProps {
  tutor: Tutor
  children: React.ReactNode
}

export function ViewTutorDialog({ tutor, children }: ViewTutorDialogProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserIcon className="h-5 w-5" />
            {tutor.firstName} {tutor.lastName}
          </DialogTitle>
          <DialogDescription>Tutor ID: {tutor.tutorId}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex items-center gap-4">
            {/* <Badge
              variant={tutor.status === "Active" ? "default" : "secondary"}
              className={
                tutor.status === "Active"
                  ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                  : tutor.status === "On Leave"
                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
                    : ""
              }
            >
              {tutor.status}
            </Badge> */}
            <Badge variant="outline">{tutor.department}</Badge>
            <div className="flex items-center gap-1">
              <StarIcon className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-medium">{tutor.rating}</span>
            </div>
            <div className="flex items-center gap-1">
              <UsersIcon className="h-4 w-4 text-muted-foreground" />
              <span>{tutor.studentsCount} students</span>
            </div>
          </div>

          <Separator />

          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Contact Information</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <MailIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{tutor.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{tutor.phone}</span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Personal Information</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">Born: {new Date(tutor.dateOfBirth).toLocaleDateString()}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Hired: </span>
                    {new Date(tutor.hireDate).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <DollarSignIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{tutor.salary}</span>
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Emergency Contact</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <UserIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{tutor.emergencyContact}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <PhoneIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{tutor.emergencyPhone}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label className="text-sm font-medium text-muted-foreground">Professional Information</Label>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center gap-2">
                    <GraduationCapIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{tutor.qualification}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Experience: </span>
                    {tutor.experience}
                  </div>
                </div>
              </div>

              <div>
                <Label className="text-sm font-medium text-muted-foreground">Address</Label>
                <p className="mt-2 text-sm">{tutor.address}</p>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">
                Teaching Subjects ({tutor.subjects.length})
              </Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {tutor.subjects.map((subject) => (
                  <Badge key={subject} variant="outline">
                    {subject}
                  </Badge>
                ))}
              </div>
            </div>

            {/* <div>
              <Label className="text-sm font-medium text-muted-foreground">
                Specializations ({tutor.specialization.length})
              </Label>
              <div className="mt-2 flex flex-wrap gap-2">
                {tutor.specialization.map((spec) => (
                  <Badge key={spec} variant="secondary">
                    {spec}
                  </Badge>
                ))}
              </div>
            </div> */}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
