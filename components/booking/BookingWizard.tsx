"use client";

import { useReducer, useCallback, useRef, useState, useTransition } from "react";
import { BookingState, BookingConfig, DaySelection, SavedBooking } from "@/lib/types";
import { calculateTotalPrice } from "@/lib/calculations";
import { saveBooking } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import ConfigForm from "./ConfigForm";
import DailyConfigTable from "./DailyConfigTable";
import SummaryPanel from "./SummaryPanel";
import SavedBookings from "./SavedBookings";

type Action =
  | { type: "SET_CONFIG"; config: BookingConfig; prevConfig: BookingConfig | null }
  | { type: "SET_STEP"; step: 1 | 2 | 3 }
  | { type: "UPDATE_DAY"; day: number; field: keyof DaySelection; value: number | null }
  | { type: "LOAD_SAVED"; saved: SavedBooking };

function generateDays(config: BookingConfig): DaySelection[] {
  const startDate = new Date(config.startDate);
  return Array.from({ length: config.numberOfDays }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    const dateStr = date.toISOString().split("T")[0];
    return {
      day: i + 1,
      date: dateStr,
      hotelId: null,
      lunchMealId: null,
      dinnerMealId: null,
    };
  });
}

function reducer(state: BookingState, action: Action): BookingState {
  switch (action.type) {
    case "SET_CONFIG": {
      let days = generateDays(action.config);

      if (action.prevConfig) {
        if (action.config.destinationCountry !== action.prevConfig.destinationCountry) {
          days = days.map((d) => ({ ...d, hotelId: null, lunchMealId: null, dinnerMealId: null }));
        } else if (
          action.prevConfig.boardType === "FB" &&
          (action.config.boardType === "HB" || action.config.boardType === "NB")
        ) {
          days = days.map((d) => ({ ...d, lunchMealId: null, dinnerMealId: null }));
        }
      }

      return { config: action.config, days, step: 2 };
    }
    case "SET_STEP":
      return { ...state, step: action.step };
    case "UPDATE_DAY":
      return {
        ...state,
        days: state.days.map((d) =>
          d.day === action.day ? { ...d, [action.field]: action.value } : d
        ),
      };
    case "LOAD_SAVED":
      return { config: action.saved.config, days: action.saved.days, step: 3 };
    default:
      return state;
  }
}

const initialState: BookingState = {
  config: null,
  days: [],
  step: 1,
};

export default function BookingWizard() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isSaving, setIsSaving] = useState(false);
  const [viewingSavedId, setViewingSavedId] = useState<string | null>(null);

  const prevConfigRef = useRef<BookingConfig | null>(null);

  const handleSaveConfig = useCallback((config: BookingConfig) => {
    dispatch({ type: "SET_CONFIG", config, prevConfig: prevConfigRef.current });
    prevConfigRef.current = config;
  }, []);

  const handleUpdateDay = useCallback(
    (day: number, field: keyof DaySelection, value: number | null) => {
      dispatch({ type: "UPDATE_DAY", day, field, value });
    },
    []
  );

  const handleNextToStep3 = useCallback(() => {
    if (!state.config) return;
    const missing = state.days.filter((d) => d.hotelId === null);
    if (missing.length > 0) {
      setError(
        `Please select a hotel for day(s): ${missing.map((d) => d.day).join(", ")}`
      );
      return;
    }
    setError(null);
    startTransition(() => {
      dispatch({ type: "SET_STEP", step: 3 });
    });
  }, [state.config, state.days]);

  const handleSave = useCallback(() => {
    if (!state.config) return;
    setIsSaving(true);
    const totalPrice = calculateTotalPrice(state.days);
    const booking: SavedBooking = {
      id: crypto.randomUUID(),
      name: `${state.config.destinationCountry} - ${state.config.startDate}`,
      config: state.config,
      days: state.days,
      totalPrice,
      savedAt: new Date().toISOString(),
    };
    saveBooking(booking);
    setIsSaving(false);
    dispatch({ type: "SET_STEP", step: 1 });
  }, [state.config, state.days]);

  const handleSelectSaved = useCallback((saved: SavedBooking) => {
    setViewingSavedId(saved.id);
    dispatch({ type: "LOAD_SAVED", saved });
  }, []);

  const handleBackToSaved = useCallback(() => {
    setViewingSavedId(null);
    dispatch({ type: "SET_STEP", step: 1 });
  }, []);

  const isViewingSaved = viewingSavedId !== null;

  return (
    <div className="mx-auto w-full max-w-[1000px] space-y-6 p-4 sm:p-6">
      {isViewingSaved && state.config ? (
        <>
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Button variant="link" className="px-0" onClick={handleBackToSaved}>
              &larr; Back to Saved Bookings
            </Button>
          </div>
          <SummaryPanel config={state.config} days={state.days} hideSave />
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold sm:text-2xl">Hotel Booking System</h1>
            <div className="flex flex-col gap-1.5 text-xs text-zinc-500 sm:flex-row sm:items-center sm:gap-2 sm:text-sm dark:text-zinc-400">
              <span className={"transition-all duration-300 " + (state.step >= 1 ? "font-semibold text-zinc-900 dark:text-zinc-50" : "")}>1. Config</span>
              <span className="hidden border-l-2 border-zinc-300 pl-3 sm:block sm:border-none sm:p-0" aria-hidden="true">&rarr;</span>
              <span className={"transition-all duration-300 border-l-2 border-zinc-300 pl-3 sm:border-none sm:p-0 " + (state.step >= 2 ? "font-semibold text-zinc-900 dark:text-zinc-50" : "")}>2. Days</span>
              <span className="hidden border-l-2 border-zinc-300 pl-3 sm:block sm:border-none sm:p-0" aria-hidden="true">&rarr;</span>
              <span className={"transition-all duration-300 border-l-2 border-zinc-300 pl-3 sm:border-none sm:p-0 " + (state.step >= 3 ? "font-semibold text-zinc-900 dark:text-zinc-50" : "")}>3. Summary</span>
            </div>
          </div>

          {state.step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
              <h2 className="mb-4 text-lg font-semibold">Booking Configuration</h2>
              <ConfigForm config={state.config} onSave={handleSaveConfig} />
            </div>
          )}

          {state.step === 2 && state.config && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
              <div className="rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
                <h2 className="mb-4 text-lg font-semibold">Daily Selections</h2>
                <DailyConfigTable
                  days={state.days}
                  destinationCountry={state.config.destinationCountry}
                  boardType={state.config.boardType}
                  onUpdateDay={handleUpdateDay}
                />
              </div>

              {error && (
                <div className="animate-in fade-in slide-in-from-left-2 duration-300 rounded-md bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                  {error}
                </div>
              )}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => dispatch({ type: "SET_STEP", step: 1 })}>
                  Back
                </Button>
                <Button onClick={handleNextToStep3} disabled={isPending}>
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Next
                </Button>
              </div>
            </div>
          )}

          {state.step === 3 && state.config && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
              <SummaryPanel
                config={state.config}
                days={state.days}
                onSave={handleSave}
                isSaving={isSaving}
              />
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => dispatch({ type: "SET_STEP", step: 2 })}>
                  Back
                </Button>
              </div>
              <SavedBookings onSelect={handleSelectSaved} />
            </div>
          )}

          {state.step !== 3 && <SavedBookings onSelect={handleSelectSaved} />}
        </>
      )}
    </div>
  );
}
