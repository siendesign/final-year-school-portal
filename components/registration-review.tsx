"use client"
import {
  BookOpenIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  GraduationCapIcon,
  MapPinIcon,
  UserIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

interface PersonalInfo {
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: Date | undefined
  gender: string
  address: string
  city: string
  state: string
  zipCode: string
  emergencyContactName: string
  emergencyContactPhone: string
  emergencyContactRelation: string
}

interface Program {
  id: string
  name: string
  description: string
  duration: string
  credits: number
  department: string
}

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

interface RegistrationReviewProps {
  personalInfo: PersonalInfo
  selectedProgram: Program
  selectedCourses: Course[]
  onSubmit: () => void
  onBack: () => void
  isSubmitting: boolean
}

export function RegistrationReview({
  personalInfo,
  selectedProgram,
  selectedCourses,
  onSubmit,
  onBack,
  isSubmitting,
}: RegistrationReviewProps) {
  const totalCredits = selectedCourses.reduce((total, course) => total + course.credits, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Review Your Registration</CardTitle>
        <CardDescription>
          Please review all information before submitting your registration. You can go back to make changes if needed.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Personal Information Summary */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <UserIcon className="h-5 w-5" />
            Personal Information
          </h3>
          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Name:</span> {personalInfo.firstName} {personalInfo.lastName}
                </div>
                <div>
                  <span className="font-medium">Email:</span> {personalInfo.email}
                </div>
                <div>
                  <span className="font-medium">Phone:</span> {personalInfo.phone}
                </div>
                <div>
                  <span className="font-medium">Date of Birth:</span> {personalInfo.dateOfBirth?.toLocaleDateString()}
                </div>
                <div className="col-span-2">
                  <span className="font-medium">Address:</span> {personalInfo.address}, {personalInfo.city}
                  {personalInfo.state && `, ${personalInfo.state}`} {personalInfo.zipCode}
                </div>
                <div>
                  <span className="font-medium">Emergency Contact:</span> {personalInfo.emergencyContactName}
                </div>
                <div>
                  <span className="font-medium">Emergency Phone:</span> {personalInfo.emergencyContactPhone}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* Program Summary */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <GraduationCapIcon className="h-5 w-5" />
            Selected Program
          </h3>
          <Card className="bg-muted/50">
            <CardContent className="pt-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="font-medium text-lg">{selectedProgram.name}</div>
                  <Badge variant="outline">{selectedProgram.department}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{selectedProgram.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <span>
                    <ClockIcon className="inline h-3 w-3 mr-1" />
                    {selectedProgram.duration}
                  </span>
                  <span>
                    <BookOpenIcon className="inline h-3 w-3 mr-1" />
                    {selectedProgram.credits} total credits
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* Courses Summary */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium flex items-center gap-2">
            <BookOpenIcon className="h-5 w-5" />
            Selected Courses ({selectedCourses.length})
          </h3>
          <div className="space-y-3">
            {selectedCourses.map((course) => ( 
              <Card key={String(course.value)} className="bg-muted/50">
                <CardContent className="pt-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="font-medium">{course.label}</div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {course.classCode}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {course.credits} Credits
                          </Badge>
                          {/* <Badge variant="outline" className="text-xs">
                            {course.department}
                          </Badge> */}
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <UserIcon className="h-3 w-3" />
                        {course.level}
                      </div>
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" />
                        {course.semester}
                      </div>
                    </div>
                    {/* <div className="space-y-1">
                      <div className="text-sm font-medium">Schedule:</div>
                      {course.schedule.map((slot, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{slot.day}</span>
                          <ClockIcon className="h-3 w-3" />
                          <span>{slot.time}</span>
                          <MapPinIcon className="h-3 w-3" />
                          <span>{slot.room}</span>
                        </div>
                      ))}
                    </div> */}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Total Credits for This Semester:</span>
                <span className="text-lg font-bold">{totalCredits} credits</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between pt-6">
          <Button variant="outline" onClick={onBack} disabled={isSubmitting}>
            Back to Course Selection
          </Button>
          <Button onClick={onSubmit} disabled={isSubmitting} size="lg">
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Submitting Registration...
              </>
            ) : (
              <>
                <CheckCircleIcon className="h-4 w-4 mr-2" />
                Complete Registration
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
