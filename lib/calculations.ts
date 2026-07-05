import { DaySelection } from "./types";
import { getHotelById, getMealById } from "./data";

export function calculateDayPrice(day: DaySelection): number {
  let total = 0;

  const hotel = day.hotelId !== null ? getHotelById(day.hotelId) : undefined;
  if (hotel) {
    total += hotel.price;
  }

  if (day.lunchMealId !== null) {
    const lunch = getMealById(day.lunchMealId);
    if (lunch) {
      total += lunch.price;
    }
  }

  if (day.dinnerMealId !== null) {
    const dinner = getMealById(day.dinnerMealId);
    if (dinner) {
      total += dinner.price;
    }
  }

  return total;
}

export function calculateTotalPrice(days: DaySelection[]): number {
  return days.reduce((sum, day) => sum + calculateDayPrice(day), 0);
}
