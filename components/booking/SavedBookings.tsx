"use client";

import { useState, useEffect } from "react";
import { SavedBooking } from "@/lib/types";
import { getSavedBookings, deleteBooking } from "@/lib/storage";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, Printer } from "lucide-react";

interface SavedBookingsProps {
  onSelect: (booking: SavedBooking) => void;
}

export default function SavedBookings({ onSelect }: SavedBookingsProps) {
  const [bookings, setBookings] = useState<SavedBooking[]>([]);

  useEffect(() => {
    setBookings(getSavedBookings());
  }, []);

  function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    deleteBooking(id);
    setBookings((prev) => prev.filter((b) => b.id !== id));
  }

  if (bookings.length === 0) return null;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950 print-area">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Saved Bookings</h2>
        <Button
          variant="outline"
          size="sm"
          onClick={() => window.print()}
          className="print-hidden"
        >
          <Printer className="mr-2 h-4 w-4" />
          Export / Print
        </Button>
      </div>
      <div className="-mx-6 overflow-x-auto px-6">
        <Table className="min-w-[600px] [&_th]:border [&_th]:border-border [&_td]:border [&_td]:border-border [&_th]:whitespace-nowrap [&_td]:whitespace-nowrap">
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-32">Name</TableHead>
              <TableHead className="min-w-28">Destination</TableHead>
              <TableHead className="min-w-20">Duration</TableHead>
              <TableHead className="min-w-24">Board Type</TableHead>
              <TableHead className="min-w-16">Total</TableHead>
              <TableHead className="min-w-24">Saved At</TableHead>
              <TableHead className="w-12 print-hidden"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bookings.map((booking) => (
              <TableRow
                key={booking.id}
                className="cursor-pointer transition-all hover:bg-muted/50"
                onClick={() => onSelect(booking)}
              >
                <TableCell className="font-medium min-w-32">{booking.name}</TableCell>
                <TableCell className="min-w-28">{booking.config.destinationCountry}</TableCell>
                <TableCell className="min-w-20">{booking.config.numberOfDays} day(s)</TableCell>
                <TableCell className="min-w-24">{booking.config.boardType}</TableCell>
                <TableCell className="min-w-16">${booking.totalPrice}</TableCell>
                <TableCell className="min-w-24 text-xs text-zinc-500">
                  {new Date(booking.savedAt).toLocaleDateString()}
                </TableCell>
                <TableCell className="print-hidden">
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={(e) => handleDelete(e, booking.id)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
