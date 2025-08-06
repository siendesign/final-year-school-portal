"use client"

import * as React from "react"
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
} from "@tanstack/react-table"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronsLeftIcon,
  ChevronsRightIcon,
  ColumnsIcon,
  MoreVerticalIcon,
  SearchIcon,
  StarIcon,
  UserPlusIcon,
  UsersIcon,
} from "lucide-react"
import { toast } from "sonner"
import { z } from "zod"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

import { AddTutorDialog } from "./add-tutor-dialog"
import { ViewTutorDialog } from "./view-tutor-dialog"

export const tutorSchema = z.object({
  id: z.number(),
  tutorId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string(),
  phone: z.string(),
  dateOfBirth: z.string(),
  status: z.string(),
  hireDate: z.string(),
  department: z.string(),
  qualification: z.string(),
  experience: z.string(),
  specialization: z.array(z.string()),
  subjects: z.array(z.string()),
  salary: z.string(),
  address: z.string(),
  emergencyContact: z.string(),
  emergencyPhone: z.string(),
  rating: z.number(),
  studentsCount: z.number(),
})


export const TutorSchema = z.object({
  id: z.number(),
  tutorId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  phone: z.string(),
  dateOfBirth: z.string().datetime(),
  status: z.enum(["ACTIVE", "INACTIVE", "SUSPENDED", "TERMINATED"]).optional(), // adjust to actual enum values
  hireDate: z.string().datetime(),
  department: z.string(),
  departmentId: z.number(),
  qualification: z.string(),
  experience: z.string(),
  salary: z.string(),
  address: z.string(),
  emergencyContact: z.string(),
  emergencyPhone: z.string(),
  rating: z.number(),
  studentsCount: z.number(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  userId: z.number(),

  user: z.object({
    id: z.number(),
    email: z.string().email(),
    role: z.enum(["TUTOR", "ADMIN", "STUDENT"]), // adjust to match your UserRole enum
    isActive: z.boolean(),
    emailVerified: z.boolean(),
    lastLogin: z.string().datetime().nullable(),
    createdAt: z.string().datetime(),
  }),

  departmentRef: z.object({
    id: z.number(),
    name: z.string(),
    code: z.string(),
    description: z.string(),
  }),

  classes: z.array(
    z.object({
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
      schedule: z.string(),
      location: z.string(),
      status: z.string(), // optionally use z.enum([...])
    })
  ),

  students: z.array(z.any()), // update if student shape is known
  specializations: z.array(z.any()), // update if known
  subjects: z.array(z.any()), // update if known
});

type Tutor = z.infer<typeof TutorSchema>

const columns: ColumnDef<Tutor>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected() || (table.getIsSomePageRowsSelected() && "indeterminate")}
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
    accessorKey: "tutorId",
    header: "Tutor ID",
    cell: ({ row }) => <div className="font-medium">{row.getValue("tutorId")}</div>,
  },
  {
    accessorKey: "firstName",
    header: "Name",
    cell: ({ row }) => (
      // <div className=""></div>
      <ViewTutorDialog tutor={row.original}>
        <Button variant="link" className="h-auto p-0 text-left font-medium">
          {row.getValue("firstName")} {row.original.lastName}
        </Button>
      </ViewTutorDialog>
    ),
  },
  {
    accessorKey: "email",
    header: "Email",
    cell: ({ row }) => <div className="text-muted-foreground">{row.getValue("email")}</div>,
  },
  {
    accessorKey: "department",
    header: "Department",
    cell: ({ row }) => <Badge variant="outline">{row.getValue("department")}</Badge>,
  },
  // {
  //   accessorKey: "status",
  //   header: "Status",
  //   cell: ({ row }) => {
  //     const status = row.getValue("status") as string
  //     return (
  //       <Badge
  //         variant={status === "Active" ? "default" : "secondary"}
  //         className={
  //           status === "Active"
  //             ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
  //             : status === "On Leave"
  //               ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
  //               : ""
  //         }
  //       >
  //         {status}
  //       </Badge>
  //     )
  //   },
  // },
  {
    accessorKey: "rating",
    header: "Rating",
    cell: ({ row }) => {
      const rating = row.getValue("rating") as number
      return (
        <div className="flex items-center gap-1">
          <StarIcon className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span className="font-medium">{rating}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "studentsCount",
    header: "Students",
    cell: ({ row }) => {
      const count = row.getValue("studentsCount") as number
      return (
        <div className="flex items-center gap-1">
          <UsersIcon className="h-4 w-4 text-muted-foreground" />
          <span>{count}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "classes",
    header: "Subjects",
    cell: ({ row }) => {
      const subjects = row.getValue("classes") as any[]
      return (
        <div className="flex flex-wrap gap-1">
          {subjects.slice(0, 2).map((subject, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {subject.className} ({subject.classCode})
            </Badge>
          ))}
          {subjects.length > 2 && (
            <Badge variant="outline" className="text-xs">
              +{subjects.length - 2}
            </Badge>
          )}
        </div>
      )
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const tutor = row.original

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreVerticalIcon className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <ViewTutorDialog tutor={tutor}>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>View details</DropdownMenuItem>
            </ViewTutorDialog>
            <DropdownMenuItem
              onClick={() => {
                toast.success("Edit functionality would be implemented here")
              }}
            >
              Edit tutor
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                toast.info("Assign students functionality would be implemented here")
              }}
            >
              Assign students
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => {
                toast.error("Delete functionality would be implemented here")
              }}
            >
              Delete tutor
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    },
  },
]

interface TutorsTableProps {
  data: Tutor[]
}

export function TutorsTable({ data }: TutorsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})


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
  })

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          <div className="relative">
            <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search tutors..."
              value={(table.getColumn("firstName")?.getFilterValue() as string) ?? ""}
              onChange={(event) => table.getColumn("firstName")?.setFilterValue(event.target.value)}
              className="pl-8 max-w-sm"
            />
          </div>
          {/* <Select
            value={(table.getColumn("status")?.getFilterValue() as string) ?? ""}
            onValueChange={(value) => table.getColumn("status")?.setFilterValue(value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="On Leave">On Leave</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
            </SelectContent>
          </Select> */}
          <Select
            value={(table.getColumn("department")?.getFilterValue() as string) ?? ""}
            onValueChange={(value) => table.getColumn("department")?.setFilterValue(value === "all" ? "" : value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              <SelectItem value="Mathematics">Mathematics</SelectItem>
              <SelectItem value="Physics">Physics</SelectItem>
              <SelectItem value="Chemistry">Chemistry</SelectItem>
              <SelectItem value="English Literature">English Literature</SelectItem>
              <SelectItem value="Computer Science">Computer Science</SelectItem>
              <SelectItem value="History">History</SelectItem>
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
                .filter((column) => typeof column.accessorFn !== "undefined" && column.getCanHide())
                .map((column) => {
                  return (
                    <DropdownMenuCheckboxItem
                      key={column.id}
                      className="capitalize"
                      checked={column.getIsVisible()}
                      onCheckedChange={(value) => column.toggleVisibility(!!value)}
                    >
                      {column.id}
                    </DropdownMenuCheckboxItem>
                  )
                })}
            </DropdownMenuContent>
          </DropdownMenu>
          <AddTutorDialog>
            <Button size="sm">
              <UserPlusIcon className="mr-2 h-4 w-4" />
              Add Tutor
            </Button>
          </AddTutorDialog>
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
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No tutors found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between px-2">
        <div className="flex-1 text-sm text-muted-foreground">
          {table.getFilteredSelectedRowModel().rows.length} of {table.getFilteredRowModel().rows.length} row(s)
          selected.
        </div>
        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex items-center space-x-2">
            <p className="text-sm font-medium">Rows per page</p>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => {
                table.setPageSize(Number(value))
              }}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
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
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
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
  )
}
