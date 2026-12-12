export type AuthMode = "login" | "register";
export type CurrencyCode = "USD" | "INR";

export interface SavedSearch {
  id: string;
  label: string;
  preferences: RecommendationPreferences;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  location: string;
  savedCarIds: string[];
  savedSearches: SavedSearch[];
  createdAt?: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export type NeedKey =
  | "commute"
  | "efficiency"
  | "family"
  | "cargo"
  | "offroad"
  | "performance"
  | "tech"
  | "electric";

export type BodyStyle =
  | "Sedan"
  | "Hatchback"
  | "Compact SUV"
  | "Midsize SUV"
  | "3-Row SUV"
  | "Pickup Truck"
  | "Sports Coupe";

export type FuelType = "Petrol" | "Hybrid" | "Plug-in Hybrid" | "Electric";

export interface Car {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  trim: string;
  price: number;
  bodyStyle: BodyStyle;
  sizeClass: "Compact" | "Midsize" | "Full-Size";
  seats: number;
  fuelType: FuelType;
  transmission: "Automatic" | "Manual";
  drivetrain: "FWD" | "RWD" | "AWD" | "4WD";
  mpgCombined: number;
  rangeMiles: number;
  horsepower: number;
  cargoCuFt: number;
  safetyRating: number;
  reliabilityScore: number;
  needsScores: Record<NeedKey, number>;
  bestFor: string[];
  pros: string[];
  cons: string[];
  summary: string;
  accentColor: string;
}

export interface RecommendedCar extends Car {
  matchScore: number;
  matchReasons: string[];
  tradeoffs: string[];
}

export interface RecommendationPreferences {
  minBudget: number;
  maxBudget: number;
  sizePreference: "any" | "compact" | "midsize" | "family";
  minSeats: number;
  bodyStyles: BodyStyle[];
  fuelTypes: FuelType[];
  transmission: "Any" | "Automatic" | "Manual";
  drivetrain: "Any" | "AWD/4WD" | "FWD" | "RWD";
  needs: NeedKey[];
  strictFilters: boolean;
}

export interface RecommendationResponse {
  preferences: RecommendationPreferences;
  totalMatches: number;
  recommendations: RecommendedCar[];
}
