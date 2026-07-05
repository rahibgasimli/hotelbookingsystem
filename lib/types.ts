export interface Country {
  id: number;
  name: string;
}

export interface Hotel {
  id: number;
  name: string;
  price: number;
}

export type BoardTypeCode = "FB" | "HB" | "NB";

export interface BoardType {
  code: BoardTypeCode;
  name: string;
}

export interface Meal {
  id: number;
  name: string;
  price: number;
}

export interface CountryMeals {
  dinner: Meal[];
  lunch: Meal[];
}

export interface DaySelection {
  day: number;
  date: string;
  hotelId: number | null;
  lunchMealId: number | null;
  dinnerMealId: number | null;
}

export interface BookingConfig {
  citizenship: string;
  startDate: string;
  numberOfDays: number;
  destinationCountry: string;
  boardType: BoardTypeCode;
}

export interface BookingState {
  config: BookingConfig | null;
  days: DaySelection[];
  step: 1 | 2 | 3;
}

export interface SavedBooking {
  id: string;
  name: string;
  config: BookingConfig;
  days: DaySelection[];
  totalPrice: number;
  savedAt: string;
}