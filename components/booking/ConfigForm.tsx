"use client";

import { useState, useTransition } from "react";
import { countries, boardTypes } from "@/lib/data";
import { BoardTypeCode, BookingConfig } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface ConfigFormProps {
  config: BookingConfig | null;
  onSave: (config: BookingConfig) => void;
}

const citizenshipOptions = [
  "Azerbaijan",
  "Turkey",
  "USA",
  "UK",
  "Germany",
  "France",
  "Russia",
  "Iran",
  "Georgia",
  "Other",
];

type ErrorState = {
  citizenship?: string;
  startDate?: string;
  numberOfDays?: string;
  destinationCountry?: string;
  boardType?: string;
};

export default function ConfigForm({ config, onSave }: ConfigFormProps) {
  const [isPending, startTransition] = useTransition();
  const [boardType, setBoardType] = useState<BoardTypeCode | "">(config?.boardType ?? "");

  const [citizenship, setCitizenship] = useState(config?.citizenship ?? "");
  const [startDate, setStartDate] = useState(config?.startDate ?? "");
  const [numberOfDays, setNumberOfDays] = useState(config?.numberOfDays?.toString() ?? "");
  const [destinationCountry, setDestinationCountry] = useState(config?.destinationCountry ?? "");

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function validate(): ErrorState {
    const errors: ErrorState = {};
    if (!citizenship) errors.citizenship = "Please select your citizenship";
    if (!startDate) errors.startDate = "Please select a start date";
    if (!numberOfDays) {
      errors.numberOfDays = "Please enter number of days";
    } else {
      const n = Number(numberOfDays);
      if (n < 1 || n > 30) errors.numberOfDays = "Must be between 1 and 30";
    }
    if (!destinationCountry) errors.destinationCountry = "Please select a destination country";
    if (!boardType) errors.boardType = "Please select a board type";
    return errors;
  }

  const errors = validate();
  const isValid = Object.keys(errors).length === 0;
  const showErrors = submitted || Object.keys(touched).length > 0;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ citizenship: true, startDate: true, numberOfDays: true, destinationCountry: true, boardType: true });
    if (!isValid) return;

    startTransition(() => {
      onSave({
        citizenship,
        startDate,
        numberOfDays: Number(numberOfDays),
        destinationCountry,
        boardType: boardType as BoardTypeCode,
      });
    });
  }

  function fieldError(field: keyof ErrorState): string | undefined {
    if (!showErrors) return undefined;
    return touched[field] || submitted ? errors[field] : undefined;
  }

  return (
    <form onSubmit={handleSubmit} className="divide-y divide-border" noValidate>
      <div className="animate-in fade-in slide-in-from-left-2 duration-300 space-y-2 pb-4 pt-4 first:pt-0">
        <Label>Citizenship</Label>
        <Select
          value={citizenship}
          onValueChange={(v) => { if (v) { setCitizenship(v); markTouched("citizenship"); } }}
        >
          <SelectTrigger className="w-full" aria-invalid={!!fieldError("citizenship")}>
            <SelectValue placeholder="Select citizenship..." />
          </SelectTrigger>
          <SelectContent>
            {citizenshipOptions.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {fieldError("citizenship") && (
          <p className="text-xs text-destructive">{errors.citizenship}</p>
        )}
      </div>

      <div className="space-y-2 pb-4 pt-4">
        <Label htmlFor="startDate">Start Date</Label>
        <Input
          id="startDate"
          type="date"
          value={startDate}
          onChange={(e) => { setStartDate(e.target.value); markTouched("startDate"); }}
          aria-invalid={!!fieldError("startDate")}
          required
        />
        {fieldError("startDate") && (
          <p className="text-xs text-destructive">{errors.startDate}</p>
        )}
      </div>

      <div className="space-y-2 pb-4 pt-4">
        <Label htmlFor="numberOfDays">Number of Days</Label>
        <Input
          id="numberOfDays"
          type="number"
          min={1}
          max={30}
          value={numberOfDays}
          onChange={(e) => { setNumberOfDays(e.target.value); markTouched("numberOfDays"); }}
          aria-invalid={!!fieldError("numberOfDays")}
          required
        />
        {fieldError("numberOfDays") && (
          <p className="text-xs text-destructive">{errors.numberOfDays}</p>
        )}
      </div>

      <div className="space-y-2 pb-4 pt-4">
        <Label>Destination Country</Label>
        <Select
          value={destinationCountry}
          onValueChange={(v) => { if (v) { setDestinationCountry(v); markTouched("destinationCountry"); } }}
        >
          <SelectTrigger className="w-full" aria-invalid={!!fieldError("destinationCountry")}>
            <SelectValue placeholder="Select country..." />
          </SelectTrigger>
          <SelectContent>
            {countries.map((c) => (
              <SelectItem key={c.id} value={c.name}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {fieldError("destinationCountry") && (
          <p className="text-xs text-destructive">{errors.destinationCountry}</p>
        )}
      </div>

      <div className="space-y-3 pb-4 pt-4">
        <Label>Board Type</Label>
        <RadioGroup
          value={boardType}
          onValueChange={(v) => { setBoardType(v as BoardTypeCode); markTouched("boardType"); }}
        >
          {boardTypes.map((bt) => (
            <div key={bt.code} className="flex items-center gap-2">
              <RadioGroupItem value={bt.code} id={`bt-${bt.code}`} />
              <Label htmlFor={`bt-${bt.code}`}>{bt.name}</Label>
            </div>
          ))}
        </RadioGroup>
        {fieldError("boardType") && (
          <p className="text-xs text-destructive">{errors.boardType}</p>
        )}
      </div>

      <Button type="submit" className="w-full mt-4" disabled={isPending}>
        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isPending ? "Saving..." : "Next"}
      </Button>
    </form>
  );
}
