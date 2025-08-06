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
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ColumnsIcon,
  MoreVerticalIcon,
  SearchIcon,
  UserPlusIcon,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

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
import { ClassWithDetails } from "@/app/app/course-scheduling/page";

export const studentSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
});

export const studentInClassSchema = z.object({
  classId: z.number(),
  studentId: z.number(),
  enrolledAt: z.string().datetime(),
  midtermGrade: z.number().nullable(),
  finalGrade: z.number().nullable(),
  attendancePercentage: z.number().nullable(),
  status: z.string(),
  student: studentSchema,
});

export const tutorSchema = z.object({
  id: z.number(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
});

export const departmentSchema = z.object({
  id: z.number(),
  name: z.string(),
  code: z.string(),
});

export const classCountSchema = z.object({
  students: z.number(),
});

export const classSchema = z.object({
  id: z.number(),
  classCode: z.string(),
  className: z.string(),
  description: z.string(),
  credits: z.number(),
  capacity: z.number(),
  enrolled: z.number(),
  semester: z.string(),
  year: z.number(),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  schedule: z.any(),
  location: z.string(),
  prerequisites: z.string().nullable(),
  status: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  tutorId: z.number(),
  subjectId: z.number(),
  departmentId: z.number(),
  tutor: tutorSchema,
  department: departmentSchema,
  students: z.array(studentInClassSchema),
  schedules: z.array(z.any()), // You can replace `z.any()` with a real schema later
  _count: classCountSchema,
});

const scheduleSchema = z.object({
  courseId: z.number(),
  instructor: z.string().min(1, "Instructor is required"),
  room: z.string().min(1, "Room is required"),
  days: z.array(z.string()).min(1, "At least one day must be selected"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  semester: z.string().min(1, "Semester is required"),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

type Classes = z.infer<typeof classSchema>;

interface UnscheduledCourse {
  id: number;
  code: string;
  name: string;
  department: string;
  instructor: string;
  credits: number;
  capacity: number;
  duration: number;
  preferredDays: string[];
  preferredTimes: string[];
}

interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  type: string;
  equipment: string[];
}

interface ScheduleTableProps {
  data: any[];
  rooms: Room[];
  onScheduleCourse: (course: any) => void;
  onEditCourse: (course: any) => void;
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

export function ScheduleTable({
  data,
  onScheduleCourse,
  onEditCourse,
}: ScheduleTableProps) {
  const columns: ColumnDef<Classes>[] = [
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
      accessorKey: "classCode",
      header: "Code",
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("classCode")}</div>
      ),
    },
    {
      accessorKey: "className",
      header: "Name",
      cell: ({ row }) => (
        <>
          <div className="h-auto p-0 text-left font-medium">
            {row.getValue("className")}
          </div>
        </>
      ),
    },
    {
      accessorKey: "department",
      header: "Department",
      cell: ({ row }) => (
        <div className="text-muted-foreground">
          {(row.getValue("department") as Classes["department"]).name}
        </div>
      ),
    },
    {
      accessorKey: "credits",
      header: "Credit",
      cell: ({ row }) => (
        <Badge variant="outline"> {row.getValue("credits")} credit</Badge>
      ),
    },
    {
      accessorKey: "status",
      header: "",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
         <div className=""></div> 
        );
      },
    },
    {
      accessorKey: "schedules",
      header: "Schedule",
      cell: ({ row }) => {
        const schedules = row.getValue("schedules") as any[];
        return <div className='flex gap-2'>
            {/* {JSON.stringify(schedules, null, 1)} */}
            {schedules.length>0 ? schedules.map((schedule)=>(
                <div key={schedule.id} className="capitalize text-gray-500">{dayMap[schedule.dayOfWeek]},</div>
            )):(
                <div className="text-gray-500">none</div>
            )}
        </div>;
      },
    },

    {
      id: "actions",
      cell: ({ row }) => {
        const course = row.original;
        console.log(course);

        return (
          <Button
            size="sm"
            variant="outline"
            className="flex-1 text-xs h-7 bg-transparent"
            onClick={(e) => {
              e.stopPropagation();
              onSchedule(course);
            }}
          >
            Schedule
          </Button>
        );
      },
    },
  ];
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  function onSchedule(course: any) {
    console.log("Scheduling course:", course);

    onScheduleCourse(course);
    // your scheduling logic here
  }

  const table = useReactTable({
    data,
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

  React.useEffect(() => {
    // Log the current state for debugging
    console.log("Table state:", {
      sorting: table.getState().sorting,
      columnFilters: table.getState().columnFilters,
      columnVisibility: table.getState().columnVisibility,
      rowSelection: table.getState().rowSelection,
    });
  }, [table.getState()]);

  React.useEffect(() => {
    // Log the data being passed to the table
    console.log("Table data:", data);
  }, [data]);

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search Classes..."
              value={
                (table.getColumn("className")?.getFilterValue() as string) ?? ""
              }
              onChange={(event) =>
                table.getColumn("className")?.setFilterValue(event.target.value)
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
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center space-x-2">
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
                  No Classes found.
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
              className="hidden h-8 w-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to first page</span>
              <ChevronsLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to previous page</span>
              <ChevronLeftIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to next page</span>
              <ChevronRightIcon className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              className="hidden h-8 w-8 p-0 lg:flex"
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
