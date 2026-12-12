const NEED_LABELS = {
  commute: "Daily Commuting",
  efficiency: "Fuel / Energy Efficiency",
  family: "Family Comfort & Safety",
  cargo: "Cargo & Road Trips",
  offroad: "All-Weather & Off-Road",
  performance: "Fun & Performance",
  tech: "Cabin Tech & Luxury",
  electric: "Low / Zero Emissions",
};

const SIZE_TO_MIN_SEATS = {
  any: 1,
  compact: 2,
  midsize: 5,
  family: 6,
};

function normalizePreferences(input = {}) {
  const minBudget = Math.max(0, Number(input.minBudget) || 0);
  const maxBudget = Math.max(minBudget || 20000, Number(input.maxBudget) || 65000);
  const sizePreference = String(input.sizePreference || "any").toLowerCase();
  const minSeats = Math.max(
    1,
    Number(input.minSeats) || SIZE_TO_MIN_SEATS[sizePreference] || 1
  );
  const bodyStyles = Array.isArray(input.bodyStyles)
    ? input.bodyStyles.filter(Boolean)
    : [];
  const fuelTypes = Array.isArray(input.fuelTypes)
    ? input.fuelTypes.filter(Boolean)
    : [];
  const transmission = String(input.transmission || "Any");
  const drivetrain = String(input.drivetrain || "Any");
  const needs = Array.isArray(input.needs)
    ? input.needs.filter((n) => Object.prototype.hasOwnProperty.call(NEED_LABELS, n))
    : [];
  const strictFilters = Boolean(input.strictFilters);

  return {
    minBudget,
    maxBudget,
    sizePreference,
    minSeats,
    bodyStyles,
    fuelTypes,
    transmission,
    drivetrain,
    needs,
    strictFilters,
  };
}

function scoreCar(car, prefs) {
  let score = 0;
  let maxPossible = 0;
  const matchReasons = [];
  const tradeoffs = [];

  // 1. Price fit (30 points)
  maxPossible += 30;
  if (car.price >= prefs.minBudget && car.price <= prefs.maxBudget) {
    // Sweet spot inside budget: closer to target budget gets full 30
    const headroom = prefs.maxBudget - car.price;
    score += 30;
    if (headroom >= 2000) {
      matchReasons.push(
        `Well within your budget ($${headroom.toLocaleString()} below max)`
      );
    } else {
      matchReasons.push(`Fits cleanly inside your $${prefs.maxBudget.toLocaleString()} ceiling`);
    }
  } else if (car.price < prefs.minBudget) {
    // Below minimum budget (not necessarily bad, slight preference penalty)
    score += 24;
    matchReasons.push(`Priced below your range at $${car.price.toLocaleString()}`);
  } else {
    const overBy = car.price - prefs.maxBudget;
    const overRatio = overBy / Math.max(1, prefs.maxBudget);
    if (overRatio <= 0.12) {
      score += 18;
      tradeoffs.push(`$${overBy.toLocaleString()} above your target budget`);
    } else if (overRatio <= 0.25) {
      score += 8;
      tradeoffs.push(`Stretch pick: $${overBy.toLocaleString()} over budget`);
    } else {
      score += 0;
      tradeoffs.push(`Significantly above your $${prefs.maxBudget.toLocaleString()} budget`);
    }
  }

  // 2. Size & Seating Fit (20 points)
  maxPossible += 20;
  let sizePts = 0;
  if (car.seats >= prefs.minSeats) {
    sizePts += 12;
  } else {
    tradeoffs.push(`Seats ${car.seats}, fewer than your ${prefs.minSeats}-seat target`);
  }

  if (prefs.sizePreference === "any") {
    sizePts += 8;
  } else if (prefs.sizePreference === "compact") {
    sizePts += car.sizeClass === "Compact" ? 8 : car.sizeClass === "Midsize" ? 4 : 1;
    if (car.sizeClass === "Compact") {
      matchReasons.push("Compact footprint for effortless parking & city agility");
    }
  } else if (prefs.sizePreference === "midsize") {
    sizePts += car.sizeClass === "Midsize" ? 8 : car.sizeClass === "Compact" ? 4 : 5;
    if (car.sizeClass === "Midsize") {
      matchReasons.push("Balanced midsize cabin & cargo proportions");
    }
  } else if (prefs.sizePreference === "family") {
    sizePts += car.seats >= 7 ? 8 : car.sizeClass === "Full-Size" ? 7 : 2;
    if (car.seats >= 7) {
      matchReasons.push(`True 3-row family seating for up to ${car.seats} passengers`);
    }
  }
  score += sizePts;

  // 3. Body style, Fuel, Transmission & Drivetrain alignment (20 points)
  maxPossible += 20;
  let specPts = 0;

  if (prefs.bodyStyles.length === 0) {
    specPts += 8;
  } else if (prefs.bodyStyles.includes(car.bodyStyle)) {
    specPts += 8;
    matchReasons.push(`Matches preferred ${car.bodyStyle} body style`);
  } else {
    tradeoffs.push(`${car.bodyStyle} rather than ${prefs.bodyStyles.join(" / ")}`);
  }

  if (prefs.fuelTypes.length === 0) {
    specPts += 6;
  } else if (prefs.fuelTypes.includes(car.fuelType)) {
    specPts += 6;
    matchReasons.push(`${car.fuelType} powertrain matches your preference`);
  } else {
    tradeoffs.push(`${car.fuelType} instead of ${prefs.fuelTypes.join(" / ")}`);
  }

  if (prefs.transmission === "Any" || prefs.transmission === car.transmission) {
    specPts += 3;
  } else {
    tradeoffs.push(`${car.transmission} transmission`);
  }

  if (
    prefs.drivetrain === "Any" ||
    (prefs.drivetrain === "AWD/4WD" &&
      (car.drivetrain === "AWD" || car.drivetrain === "4WD")) ||
    prefs.drivetrain === car.drivetrain
  ) {
    specPts += 3;
    if (prefs.drivetrain === "AWD/4WD") {
      matchReasons.push(`Equipped with ${car.drivetrain} traction`);
    }
  } else {
    tradeoffs.push(`${car.drivetrain} drivetrain`);
  }
  score += specPts;

  // 4. User Needs / Use-Case Fit (30 points)
  maxPossible += 30;
  const activeNeeds =
    prefs.needs.length > 0 ? prefs.needs : ["commute", "efficiency", "family"];
  const avgNeedScore =
    activeNeeds.reduce((sum, key) => sum + (car.needsScores[key] || 5), 0) /
    activeNeeds.length;
  const needPts = (avgNeedScore / 10) * 25;
  // Reliability & safety bonus (up to 5 pts)
  const qualityPts =
    ((car.reliabilityScore / 10) * 0.6 + (car.safetyRating / 5) * 0.4) * 5;
  score += needPts + qualityPts;

  // Highlight strongest matching needs
  const topMatchedNeeds = [...activeNeeds]
    .map((key) => ({ key, val: car.needsScores[key] || 0 }))
    .sort((a, b) => b.val - a.val)
    .filter((item) => item.val >= 8)
    .slice(0, 2);

  if (topMatchedNeeds.length > 0) {
    const labels = topMatchedNeeds.map((n) => `${NEED_LABELS[n.key]} (${n.val}/10)`);
    matchReasons.push(`Excels at ${labels.join(" & ")}`);
  }

  // Add reliability highlight if standout
  if (car.reliabilityScore >= 9.2 && matchReasons.length < 4) {
    matchReasons.push(`Standout ${car.reliabilityScore}/10 reliability rating`);
  }

  const matchScore = Math.max(
    1,
    Math.min(99, Math.round((score / maxPossible) * 100))
  );

  return {
    ...car,
    id: String(car._id || car.id || car.slug),
    matchScore,
    matchReasons: matchReasons.slice(0, 4),
    tradeoffs: tradeoffs.slice(0, 2),
  };
}

function recommendCars(cars, rawPreferences = {}) {
  const prefs = normalizePreferences(rawPreferences);

  let pool = cars;
  if (prefs.strictFilters) {
    pool = cars.filter((car) => {
      if (car.price < prefs.minBudget || car.price > prefs.maxBudget) return false;
      if (car.seats < prefs.minSeats) return false;
      if (prefs.bodyStyles.length && !prefs.bodyStyles.includes(car.bodyStyle)) {
        return false;
      }
      if (prefs.fuelTypes.length && !prefs.fuelTypes.includes(car.fuelType)) {
        return false;
      }
      if (prefs.transmission !== "Any" && car.transmission !== prefs.transmission) {
        return false;
      }
      if (
        prefs.drivetrain !== "Any" &&
        !(
          prefs.drivetrain === "AWD/4WD" &&
          (car.drivetrain === "AWD" || car.drivetrain === "4WD")
        ) &&
        car.drivetrain !== prefs.drivetrain
      ) {
        return false;
      }
      return true;
    });
  }

  const scored = pool
    .map((car) => scoreCar(car, prefs))
    .sort((a, b) => b.matchScore - a.matchScore || a.price - b.price);

  return {
    preferences: prefs,
    totalMatches: scored.length,
    recommendations: scored,
  };
}

module.exports = {
  NEED_LABELS,
  normalizePreferences,
  recommendCars,
};
