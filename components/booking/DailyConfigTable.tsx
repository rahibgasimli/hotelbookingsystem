"use client";

import { DaySelection, BoardTypeCode } from "@/lib/types";
import { getHotelsByCountry, getMealsByCountry } from "@/lib/data";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DailyConfigTableProps {
  days: DaySelection[];
  destinationCountry: string;
  boardType: BoardTypeCode;
  onUpdateDay: (day: number, field: keyof DaySelection, value: number | null) => void;
}

export default function DailyConfigTable({
  days,
  destinationCountry,
  boardType,
  onUpdateDay,
}: DailyConfigTableProps) {
  const hotels = getHotelsByCountry(destinationCountry);
  const countryMeals = getMealsByCountry(destinationCountry);

  function handleSelection(day: number, field: "hotelId" | "lunchMealId" | "dinnerMealId", value: string) {
    const parsed = value === "" ? null : Number(value);

    if (field === "lunchMealId" && boardType === "HB" && parsed !== null) {
      onUpdateDay(day, "dinnerMealId", null);
    }
    if (field === "dinnerMealId" && boardType === "HB" && parsed !== null) {
      onUpdateDay(day, "lunchMealId", null);
    }

    onUpdateDay(day, field, parsed);
  }

  const isHB = boardType === "HB";
  const isNB = boardType === "NB";

  function getMealSelectValue(day: DaySelection, type: "lunchMealId" | "dinnerMealId"): string {
    const val = day[type];
    return val !== null ? val.toString() : "";
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">Day</TableHead>
            <TableHead className="w-32">Date</TableHead>
            <TableHead>Hotel</TableHead>
            <TableHead>Lunch</TableHead>
            <TableHead>Dinner</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {days.map((day, i) => (
            <TableRow key={day.day} className="animate-in fade-in slide-in-from-left-2 duration-300"
              style={{ animationDelay: `${i * 50}ms` }}>
              <TableCell className="font-medium">Day {day.day}</TableCell>
              <TableCell>{day.date}</TableCell>
              <TableCell>
                <Select
                  value={day.hotelId?.toString() ?? ""}
                  onValueChange={(v) => handleSelection(day.day, "hotelId", v ?? "")}
                >
                  <SelectTrigger className="w-full min-w-36">
                    <SelectValue placeholder="Select hotel..." />
                  </SelectTrigger>
                  <SelectContent>
                    {hotels.map((h) => (
                      <SelectItem key={h.id} value={h.id.toString()}>
                        {h.name} (${h.price})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell>
                {isNB ? (
                  <Select disabled>
                    <SelectTrigger className="w-full min-w-36">
                      <SelectValue placeholder="Not available" />
                    </SelectTrigger>
                    <SelectContent />
                  </Select>
                ) : (
                  <Select
                    value={getMealSelectValue(day, "lunchMealId")}
                    onValueChange={(v) => handleSelection(day.day, "lunchMealId", v ?? "")}
                    disabled={isHB && day.dinnerMealId !== null}
                  >
                    <SelectTrigger className="w-full min-w-36">
                      <SelectValue
                        placeholder={
                          isHB && day.dinnerMealId !== null ? "Dinner selected" : "Select lunch..."
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {countryMeals.lunch.map((m) => (
                        <SelectItem key={m.id} value={m.id.toString()}>
                          {m.name} (${m.price})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </TableCell>
              <TableCell>
                {isNB ? (
                  <Select disabled>
                    <SelectTrigger className="w-full min-w-36">
                      <SelectValue placeholder="Not available" />
                    </SelectTrigger>
                    <SelectContent />
                  </Select>
                ) : (
                  <Select
                    value={getMealSelectValue(day, "dinnerMealId")}
                    onValueChange={(v) => handleSelection(day.day, "dinnerMealId", v ?? "")}
                    disabled={isHB && day.lunchMealId !== null}
                  >
                    <SelectTrigger className="w-full min-w-36">
                      <SelectValue
                        placeholder={
                          isHB && day.lunchMealId !== null ? "Lunch selected" : "Select dinner..."
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {countryMeals.dinner.map((m) => (
                        <SelectItem key={m.id} value={m.id.toString()}>
                          {m.name} (${m.price})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
