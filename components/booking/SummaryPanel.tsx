"use client";

import { BookingConfig, DaySelection } from "@/lib/types";
import { getHotelById, getMealById, boardTypes } from "@/lib/data";
import { calculateDayPrice, calculateTotalPrice } from "@/lib/calculations";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Save, Loader2 } from "lucide-react";

interface SummaryPanelProps {
  config: BookingConfig;
  days: DaySelection[];
  onSave?: () => void;
  isSaving?: boolean;
  hideSave?: boolean;
}

export default function SummaryPanel({ config, days, onSave, isSaving, hideSave }: SummaryPanelProps) {
  const boardTypeName = boardTypes.find((bt) => bt.code === config.boardType)?.name ?? config.boardType;
  const totalPrice = calculateTotalPrice(days);

  return (
    <div className="space-y-6">
      <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        <CardHeader>
          <CardTitle>Configuration Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Citizenship:</span>
              <p className="font-medium">{config.citizenship}</p>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Start Date:</span>
              <p className="font-medium">{config.startDate}</p>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Duration:</span>
              <p className="font-medium">{config.numberOfDays} day(s)</p>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Destination:</span>
              <p className="font-medium">{config.destinationCountry}</p>
            </div>
            <div>
              <span className="text-zinc-500 dark:text-zinc-400">Board Type:</span>
              <Badge variant="secondary">{boardTypeName}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: "150ms" }}>
        <CardHeader>
          <CardTitle>Daily Selections</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Day</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Hotel</TableHead>
                <TableHead>Lunch</TableHead>
                <TableHead>Dinner</TableHead>
                <TableHead className="text-right">Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {days.map((day) => {
                const hotel = day.hotelId !== null ? getHotelById(day.hotelId) : null;
                const lunch = day.lunchMealId !== null ? getMealById(day.lunchMealId) : null;
                const dinner = day.dinnerMealId !== null ? getMealById(day.dinnerMealId) : null;
                const dayPrice = calculateDayPrice(day);

                return (
                  <TableRow key={day.day} className="transition-all hover:bg-muted/50">
                    <TableCell className="font-medium">Day {day.day}</TableCell>
                    <TableCell>{day.date}</TableCell>
                    <TableCell>{hotel?.name ?? "-"}</TableCell>
                    <TableCell>{lunch?.name ?? "-"}</TableCell>
                    <TableCell>{dinner?.name ?? "-"}</TableCell>
                    <TableCell className="text-right">${dayPrice}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="animate-in fade-in slide-in-from-bottom-4 duration-500 border-emerald-200 dark:border-emerald-800" style={{ animationDelay: "300ms" }}>
        <CardHeader>
          <CardTitle>Total Price</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {days.map((day) => {
              const dayPrice = calculateDayPrice(day);
              return (
                <div key={day.day} className="flex justify-between text-sm">
                  <span className="text-zinc-500 dark:text-zinc-400">Day {day.day}</span>
                  <span>${dayPrice}</span>
                </div>
              );
            })}
            <Separator className="my-2" />
            <div className="flex justify-between text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              <span>Grand Total</span>
              <span>${totalPrice}</span>
            </div>
          </div>

          {!hideSave && (
            <Button className="mt-4 w-full" onClick={onSave} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isSaving ? "Saving..." : "Save Booking"}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
