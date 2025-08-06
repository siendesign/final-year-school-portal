"use client"

import * as React from "react"
import { ClockIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface AvailabilityFormProps {
  data: any
  onUpdate: (data: any) => void
  onNext: () => void
  onBack: () => void
  timeSlots: string[]
  daysOfWeek: string[]
}

export function AvailabilityForm({ data, onUpdate, onNext, onBack, timeSlots, daysOfWeek }: AvailabilityFormProps) {
  const [formData, setFormData] = React.useState({
    availability: data.availability || {},
    preferredHours: data.preferredHours || "",
    maxHoursPerWeek: data.maxHoursPerWeek || "",
    availabilityNotes: data.availabilityNotes || "",
    flexibleSchedule: data.flexibleSchedule || false,
    weekendAvailability: data.weekendAvailability || false,
  })

  const handleInputChange = (field: string, value: any) => {
    const updatedData = { ...formData, [field]: value }
    setFormData(updatedData)
    onUpdate(updatedData)
  }

  const toggleTimeSlot = (day: string, timeSlot: string) => {
    const currentAvailability = formData.availability[day] || []
    const isSelected = currentAvailability.includes(timeSlot)

    let updatedSlots
    if (isSelected) {
      updatedSlots = currentAvailability.filter((slot: string) => slot !== timeSlot)
    } else {
      updatedSlots = [...currentAvailability, timeSlot]
    }

    const updatedAvailability = {
      ...formData.availability,
      [day]: updatedSlots,
    }

    handleInputChange("availability", updatedAvailability)
  }

  const selectAllDay = (day: string) => {
    const updatedAvailability = {
      ...formData.availability,
      [day]: [...timeSlots],
    }
    handleInputChange("availability", updatedAvailability)
  }

  const clearDay = (day: string) => {
    const updatedAvailability = {
      ...formData.availability,
      [day]: [],
    }
    handleInputChange("availability", updatedAvailability)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Check if at least some availability is set
    const hasAvailability = Object.values(formData.availability).some((slots: any) => slots && slots.length > 0)

    if (!hasAvailability) {
      alert("Please select at least some available time slots")
      return
    }

    onNext()
  }

  const getTotalSelectedSlots = () => {
    return Object.values(formData.availability).reduce((total: number, slots: any) => total + (slots?.length || 0), 0)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Availability & Schedule</CardTitle>
        <CardDescription>Set your teaching availability and schedule preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Schedule Preferences */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="preferredHours">Preferred Teaching Hours</Label>
              <Select
                value={formData.preferredHours}
                onValueChange={(value) => handleInputChange("preferredHours", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select preferred hours" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="morning">Morning (8AM - 12PM)</SelectItem>
                  <SelectItem value="afternoon">Afternoon (12PM - 5PM)</SelectItem>
                  <SelectItem value="evening">Evening (5PM - 8PM)</SelectItem>
                  <SelectItem value="flexible">Flexible</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxHoursPerWeek">Max Hours Per Week</Label>
              <Select
                value={formData.maxHoursPerWeek}
                onValueChange={(value) => handleInputChange("maxHoursPerWeek", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select max hours" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">Up to 10 hours</SelectItem>
                  <SelectItem value="20">Up to 20 hours</SelectItem>
                  <SelectItem value="30">Up to 30 hours</SelectItem>
                  <SelectItem value="40">Up to 40 hours</SelectItem>
                  <SelectItem value="40+">40+ hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Flexibility Options */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="flexibleSchedule"
                checked={formData.flexibleSchedule}
                onCheckedChange={(checked) => handleInputChange("flexibleSchedule", checked)}
              />
              <Label htmlFor="flexibleSchedule">I have a flexible schedule</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="weekendAvailability"
                checked={formData.weekendAvailability}
                onCheckedChange={(checked) => handleInputChange("weekendAvailability", checked)}
              />
              <Label htmlFor="weekendAvailability">Available on weekends</Label>
            </div>
          </div>

          {/* Weekly Availability Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-medium">Weekly Availability</Label>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <ClockIcon className="h-4 w-4" />
                {getTotalSelectedSlots()} slots selected
              </div>
            </div>

            <div className="border rounded-lg overflow-hidden">
              <div className="grid grid-cols-8 bg-muted">
                <div className="p-3 font-medium">Time</div>
                {daysOfWeek.map((day) => (
                  <div key={day} className="p-3 font-medium text-center">
                    <div>{day.slice(0, 3)}</div>
                    <div className="mt-1 space-x-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        onClick={() => selectAllDay(day)}
                      >
                        All
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs"
                        onClick={() => clearDay(day)}
                      >
                        None
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {timeSlots.map((timeSlot) => (
                <div key={timeSlot} className="grid grid-cols-8 border-t">
                  <div className="p-3 text-sm font-medium bg-muted/50">{timeSlot}</div>
                  {daysOfWeek.map((day) => {
                    const isSelected = formData.availability[day]?.includes(timeSlot)
                    return (
                      <div key={`${day}-${timeSlot}`} className="p-3 text-center">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleTimeSlot(day, timeSlot)}
                          className={cn("h-5 w-5", isSelected && "bg-primary border-primary")}
                        />
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          <div className="space-y-2">
            <Label htmlFor="availabilityNotes">Additional Availability Notes</Label>
            <Textarea
              id="availabilityNotes"
              value={formData.availabilityNotes}
              onChange={(e) => handleInputChange("availabilityNotes", e.target.value)}
              placeholder="Any specific notes about your availability, preferred break times, or scheduling constraints..."
              rows={3}
            />
          </div>

          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onBack}>
              Back
            </Button>
            <Button type="submit">Continue to Preferences</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
