"use client";

import * as React from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  CalendarCheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ColumnsIcon,
  GraduationCapIcon,
  MailIcon,
  MoreVerticalIcon,
  SearchIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UserCheckIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CourseResponse } from "@/app/app/tutor-dashboard/course/[id]/page";

interface Student {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  profileImage: string;
  currentGrade: number;
  finalGrade: string | null;
  status: string;
  attendanceRate: number;
  attendanceCount: {
    present: number;
    absent: number;
    late: number;
    excused: number;
  };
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
  lastActivity: string;
}

export interface StudentInfo {
  id: number;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  attendanceRecords: any[]; // replace `any` with a more specific type if you have it
}

export interface Studentdata {
  classId: number;
  studentId: number;
  enrolledAt: string; // ISO date string
  midtermGrade: number | null;
  finalGrade: number | null;
  attendancePercentage: number | null;
  status: "ENROLLED" | "DROPPED" | "COMPLETED"; // you can adjust based on your app
  student: StudentInfo;
}

// This matches the array you posted
export type ClassEnrollmentList = Studentdata[];

interface StudentsManagementTableProps {
  students: CourseResponse["data"]["students"];
  onMarkAttendance: (studentIds: string[]) => void;
  onAssignGrade: (studentId: string) => void;
  onBulkGradeAssignment: (studentIds: string[]) => void;
}

export function StudentsManagementTable({
  students,
  onMarkAttendance,
  onAssignGrade,
  onBulkGradeAssignment,
}: StudentsManagementTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Excellent":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "Active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "At Risk":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "Needs Attention":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return "text-green-600";
    if (grade >= 80) return "text-blue-600";
    if (grade >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const columns: ColumnDef<CourseResponse["data"]["students"][0]>[] = [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "student",
      header: "Student",
      cell: ({ row }) => {
        const student = row.original;
        console.log(student);

        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="uppercase">
                {student.student.firstName.charAt(0)}
                {student.student.lastName.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium capitalize">
                {student.student.firstName} {student.student.lastName}
              </div>
              <div className="text-sm text-muted-foreground">
                {student.student.studentId}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "midtermGrade",
      header: "Current Grade",
      cell: ({ row }) => {
        const grade = row.original.midtermGrade as string;
        return (
          <div className="flex items-center gap-2">
            {grade ? (
              <>
                <span className={`font-medium ${getGradeColor(Number(grade))}`}>
                  {grade && Number(grade).toFixed(1)}%
                </span>
                {Number(grade) >= 90 ? (
                  <TrendingUpIcon className="h-4 w-4 text-green-600" />
                ) : Number(grade) < 70 ? (
                  <TrendingDownIcon className="h-4 w-4 text-red-600" />
                ) : (
                  <div className="">-</div>
                )}
              </>
            ) : null}
          </div>
        );
      },
    },
    {
      accessorKey: "finalGrade",
      header: "Final Grade",
      cell: ({ row }) => {
        const finalGrade = row.getValue("finalGrade") as string | null;
        return (
          <div className="flex items-center gap-2">
            {finalGrade ? (
              <Badge variant="outline" className="font-medium">
                {finalGrade}
              </Badge>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onAssignGrade(String(row.original.student.id))}
                className="h-6 px-2 text-xs"
              >
                {/* {JSON.stringify(row.original.student.id, null, 2)} */}
                Assign Grade
              </Button>
            )}
          </div>
        );
      },
    },
    // {
    //   accessorKey: "attendanceRate",
    //   header: "Attendance",
    //   cell: ({ row }) => {
    //     const attendance = row.getValue("attendanceRate") as number
    //     const attendanceCount = row.original.attendanceCount
    //     return (
    //       <div className="space-y-1">
    //         <div className="flex items-center justify-between text-sm">
    //           <span className="font-medium">{attendance.toFixed(1)}%</span>
    //           <span className="text-muted-foreground">
    //             {attendanceCount.present}/{attendanceCount.present + attendanceCount.absent + attendanceCount.late}
    //           </span>
    //         </div>
    //         <Progress value={attendance} className="h-1" />
    //         <div className="flex gap-1 text-xs text-muted-foreground">
    //           <span>P: {attendanceCount.present}</span>
    //           <span>A: {attendanceCount.absent}</span>
    //           {attendanceCount.late > 0 && <span>L: {attendanceCount.late}</span>}
    //           {attendanceCount.excused > 0 && <span>E: {attendanceCount.excused}</span>}
    //         </div>
    //       </div>
    //     )
    //   },
    // },
    // {
    //   accessorKey: "assignments",
    //   header: "Assignments",
    //   cell: ({ row }) => {
    //     const assignments = row.original.assignments
    //     return (
    //       <div className="text-sm">
    //         <div className="font-medium">
    //           {assignments.submitted}/{assignments.total}
    //         </div>
    //         <div className="text-muted-foreground">Avg: {assignments.averageScore.toFixed(1)}%</div>
    //       </div>
    //     )
    //   },
    // },

    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge className={getStatusColor(status)} variant="secondary">
            {status}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const student = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreVerticalIcon className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  toast.success(
                    "View student details functionality would be implemented here"
                  );
                }}
              >
                View Details
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  toast.success(
                    "Send message functionality would be implemented here"
                  );
                }}
              >
                <MailIcon className="h-4 w-4 mr-2" />
                Send Message
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => onMarkAttendance([String(student.studentId)])}>
                <UserCheckIcon className="h-4 w-4 mr-2" />
                Mark Attendance
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onAssignGrade(String(student.studentId))}>
                <GraduationCapIcon className="h-4 w-4 mr-2" />
                Assign Grade
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const table = useReactTable({
    data: students,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  const selectedStudentIds = table
    .getFilteredSelectedRowModel()
    .rows.map((row) => row.original.student.studentId);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={
                (table.getColumn("student")?.getFilterValue() as string) ?? ""
              }
              onChange={(event) =>
                table.getColumn("student")?.setFilterValue(event.target.value)
              }
              className="pl-8 max-w-sm"
            />
          </div>
          <Select
            value={
              (table.getColumn("status")?.getFilterValue() as string) ?? ""
            }
            onValueChange={(value) =>
              table
                .getColumn("status")
                ?.setFilterValue(value === "all" ? "" : value)
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Excellent">Excellent</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="At Risk">At Risk</SelectItem>
              <SelectItem value="Needs Attention">Needs Attention</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center space-x-2">
          {selectedStudentIds.length > 0 && (
            <>
              <Button size="sm" onClick={() => onMarkAttendance(selectedStudentIds)}>
                <CalendarCheckIcon className="mr-2 h-4 w-4" />
                Mark Attendance ({selectedStudentIds.length})
              </Button>
              <Button size="sm" variant="outline" onClick={() => onBulkGradeAssignment(selectedStudentIds)}>
                <GraduationCapIcon className="mr-2 h-4 w-4" />
                Assign Grades ({selectedStudentIds.length})
              </Button>
            </>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <ColumnsIcon className="mr-2 h-4 w-4" />
                Columns
                <ChevronDownIcon className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              {table
                .getAllColumns()
                .filter(
                  (column) =>
                    typeof column.accessorFn !== "undefined" &&
                    column.getCanHide()
                )
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) =>
                        column.toggleVisibility(!!value)
                      }
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  );
                })}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No students found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between px-2">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of{" "}
          {table.getFilteredRowModel().rows.length} row(s) selected.
        </div>
        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value));
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue
                  placeholder={table.getState().pagination.pageSize}
                />
              </SelectTrigger>
              <SelectContent side="top">
                {[10, 20, 30, 40, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex w-[100px] items-center justify-center text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex bg-transparent"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to first page</span>
              <ChevronsLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0 bg-transparent"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0 bg-transparent"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex bg-transparent"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to last page</span>
              <ChevronsRightIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
