import type {
  BodyStyle,
  CurrencyCode,
  FuelType,
  NeedKey,
  RecommendationPreferences,
} from "../types";

export const USD_TO_INR = 84;

export function formatPrice(usdPrice: number, currency: CurrencyCode): string {
  if (currency === "INR") {
    const inr = usdPrice * USD_TO_INR;
    const lakhs = inr / 100000;
    return `₹${lakhs.toFixed(1)} Lakh`;
  }
  return `$${usdPrice.toLocaleString("en-US")}`;
}

export function formatExactCurrency(
  usdAmount: number,
  currency: CurrencyCode
): string {
  if (currency === "INR") {
    return `₹${Math.round(usdAmount * USD_TO_INR).toLocaleString("en-IN")}`;
  }
  return `$${Math.round(usdAmount).toLocaleString("en-US")}`;
}

export function calculateMonthlyPayment(
  usdPrice: number,
  downPaymentPct: number,
  annualRatePct: number,
  months: number
): number {
  const principal = Math.max(0, usdPrice * (1 - downPaymentPct / 100));
  const monthlyRate = annualRatePct / 100 / 12;
  if (monthlyRate === 0) {
    return principal / months;
  }
  return (
    (principal * (monthlyRate * Math.pow(1 + monthlyRate, months))) /
    (Math.pow(1 + monthlyRate, months) - 1)
  );
}

export const NEED_OPTIONS: {
  key: NeedKey;
  label: string;
  short: string;
}[] = [
  { key: "commute", label: "City Commuting & Parking", short: "Commute" },
  { key: "efficiency", label: "Fuel / Energy Savings", short: "Efficiency" },
  { key: "family", label: "Family Comfort & Safety", short: "Family" },
  { key: "cargo", label: "Cargo & Road Trips", short: "Cargo" },
  { key: "offroad", label: "All-Weather & Trails", short: "Off-Road" },
  { key: "performance", label: "Fun & Performance", short: "Performance" },
  { key: "tech", label: "Modern Tech & Cabin", short: "Tech" },
  { key: "electric", label: "Low / Zero Emissions", short: "Eco / EV" },
];

export const BODY_STYLE_OPTIONS: BodyStyle[] = [
  "Sedan",
  "Hatchback",
  "Compact SUV",
  "Midsize SUV",
  "3-Row SUV",
  "Pickup Truck",
  "Sports Coupe",
];

export const FUEL_OPTIONS: FuelType[] = [
  "Petrol",
  "Hybrid",
  "Plug-in Hybrid",
  "Electric",
];

export const DEFAULT_PREFERENCES: RecommendationPreferences = {
  minBudget: 18000,
  maxBudget: 38000,
  sizePreference: "any",
  minSeats: 5,
  bodyStyles: [],
  fuelTypes: [],
  transmission: "Any",
  drivetrain: "Any",
  needs: ["commute", "efficiency"],
  strictFilters: false,
};

export interface PresetProfile {
  id: string;
  title: string;
  subtitle: string;
  preferences: RecommendationPreferences;
}

export const PRESET_PROFILES: PresetProfile[] = [
  {
    id: "student-budget",
    title: "Smart Budget Commuter",
    subtitle: "Under $28k • High MPG • Easy to park",
    preferences: {
      minBudget: 18000,
      maxBudget: 28000,
      sizePreference: "compact",
      minSeats: 4,
      bodyStyles: ["Sedan", "Hatchback"],
      fuelTypes: [],
      transmission: "Any",
      drivetrain: "Any",
      needs: ["commute", "efficiency"],
      strictFilters: false,
    },
  },
  {
    id: "family-allrounder",
    title: "Growing Family SUV",
    subtitle: "Under $48k • 5–8 seats • Safety & cargo",
    preferences: {
      minBudget: 28000,
      maxBudget: 48000,
      sizePreference: "family",
      minSeats: 5,
      bodyStyles: ["Compact SUV", "Midsize SUV", "3-Row SUV"],
      fuelTypes: [],
      transmission: "Automatic",
      drivetrain: "AWD/4WD",
      needs: ["family", "cargo", "efficiency"],
      strictFilters: false,
    },
  },
  {
    id: "ev-tech",
    title: "Electric & Tech Forward",
    subtitle: "EV / PHEV • Zero-emission commute",
    preferences: {
      minBudget: 30000,
      maxBudget: 50000,
      sizePreference: "midsize",
      minSeats: 5,
      bodyStyles: [],
      fuelTypes: ["Electric", "Plug-in Hybrid"],
      transmission: "Automatic",
      drivetrain: "Any",
      needs: ["electric", "tech", "efficiency"],
      strictFilters: false,
    },
  },
  {
    id: "weekend-trail",
    title: "Adventure & All-Weather",
    subtitle: "AWD/4WD • Cargo • Snow & trails",
    preferences: {
      minBudget: 25000,
      maxBudget: 42000,
      sizePreference: "midsize",
      minSeats: 5,
      bodyStyles: ["Compact SUV", "Midsize SUV", "Pickup Truck"],
      fuelTypes: [],
      transmission: "Automatic",
      drivetrain: "AWD/4WD",
      needs: ["offroad", "cargo"],
      strictFilters: false,
    },
  },
  {
    id: "enthusiast",
    title: "Driver's Pick",
    subtitle: "Engaging handling • Performance & style",
    preferences: {
      minBudget: 25000,
      maxBudget: 52000,
      sizePreference: "any",
      minSeats: 2,
      bodyStyles: ["Sports Coupe", "Sedan", "Hatchback"],
      fuelTypes: [],
      transmission: "Any",
      drivetrain: "Any",
      needs: ["performance", "tech"],
      strictFilters: false,
    },
  },
];
