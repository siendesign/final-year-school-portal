"use client"
import { Filter, Building2, GraduationCap, MapPin, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface Department {
  id: number
  name: string
  code: string
  color: string
}

interface Instructor {
  id: string
  name: string
  department: string
  email: string
  maxHours: number
}

interface Room {
  id: string
  name: string
  building: string
  capacity: number
  type: string
  equipment: string[]
}

interface ScheduleFiltersProps {
  departments: Department[]
  instructors: Instructor[]
  rooms: Room[]
  selectedDepartment?: string
  selectedInstructor?: string
  selectedRoom?: string
  onDepartmentChange: (department?: string) => void
  onInstructorChange: (instructor?: string) => void
  onRoomChange: (room?: string) => void
  onClearFilters: () => void
}

export function ScheduleFilters({
  departments,
  instructors,
  rooms,
  selectedDepartment,
  selectedInstructor,
  selectedRoom,
  onDepartmentChange,
  onInstructorChange,
  onRoomChange,
  onClearFilters,
}: ScheduleFiltersProps) {
  const hasActiveFilters = selectedDepartment || selectedInstructor || selectedRoom

  const selectedDepartmentData = departments.find((d) => d.name === selectedDepartment)
  const selectedInstructorData = instructors.find((i) => i.name === selectedInstructor)
  const selectedRoomData = rooms.find((r) => r.name === selectedRoom)

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters} className="text-xs">
              <X className="h-3 w-3 mr-1" />
              Clear All
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Department Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            Department
          </label>
          <Select
            value={selectedDepartment || "all"}
            onValueChange={(value) => onDepartmentChange(value === "all" ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All departments</SelectItem>
              {departments.map((dept) => (
                <SelectItem key={dept.id} value={dept.name}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: dept.color }} />
                    {dept.name}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Instructor Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <GraduationCap className="h-4 w-4" />
            Instructor
          </label>
          <Select
            value={selectedInstructor || "all"}
            onValueChange={(value) => onInstructorChange(value === "all" ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All instructors" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All instructors</SelectItem>
              {instructors.map((instructor) => (
                <SelectItem key={instructor.id} value={instructor.name}>
                  <div>
                    <div className="font-medium">{instructor.name}</div>
                    <div className="text-xs text-muted-foreground">{instructor.department}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Room Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium flex items-center gap-2">
            <MapPin className="h-4 w-4" />
            Room
          </label>
          <Select
            value={selectedRoom || "all"}
            onValueChange={(value) => onRoomChange(value === "all" ? undefined : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All rooms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All rooms</SelectItem>
              {rooms.map((room) => (
                <SelectItem key={room.id} value={room.name}>
                  <div>
                    <div className="font-medium">{room.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {room.building} • {room.capacity} capacity
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="space-y-2 pt-2 border-t">
            <div className="text-sm font-medium">Active Filters:</div>
            <div className="flex flex-wrap gap-2">
              {selectedDepartmentData && (
                <Badge variant="secondary" className="text-xs">
                  <Building2 className="h-3 w-3 mr-1" />
                  {selectedDepartmentData.name}
                  <button
                    onClick={() => onDepartmentChange(undefined)}
                    className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                  >
                    <X className="h-2 w-2" />
                  </button>
                </Badge>
              )}
              {selectedInstructorData && (
                <Badge variant="secondary" className="text-xs">
                  <GraduationCap className="h-3 w-3 mr-1" />
                  {selectedInstructorData.name}
                  <button
                    onClick={() => onInstructorChange(undefined)}
                    className="ml-1 hover:bg-gray-300 rounded-full p-0.5"
                  >
                    <X className="h-2 w-2" />
                  </button>
                </Badge>
              )}
              {selectedRoomData && (
                <Badge variant="secondary" className="text-xs">
                  <MapPin className="h-3 w-3 mr-1" />
                  {selectedRoomData.name}
                  <button onClick={() => onRoomChange(undefined)} className="ml-1 hover:bg-gray-300 rounded-full p-0.5">
                    <X className="h-2 w-2" />
                  </button>
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
