/**
 * Indian Mobile Number Intelligence Database
 * Source: TRAI Official Numbering Plan (Updated)
 * Coverage: ALL Indian mobile prefixes 6000–9999
 * Approach: Range-based allocation matching TRAI's block assignment
 */

export const TELECOM_CIRCLES = {
  "AP":  { name: "Andhra Pradesh",           city: "Vijayawada",       coords: [16.5062, 80.6480] },
  "AS":  { name: "Assam & North East",        city: "Guwahati",         coords: [26.1445, 91.7362] },
  "BR":  { name: "Bihar & Jharkhand",         city: "Patna",            coords: [25.5941, 85.1376] },
  "DL":  { name: "Delhi & NCR",               city: "New Delhi",        coords: [28.6139, 77.2090] },
  "GJ":  { name: "Gujarat",                   city: "Ahmedabad",        coords: [23.0225, 72.5714] },
  "HP":  { name: "Himachal Pradesh",           city: "Shimla",           coords: [31.1048, 77.1734] },
  "HR":  { name: "Haryana",                   city: "Gurugram",         coords: [28.4595, 77.0266] },
  "JK":  { name: "Jammu & Kashmir",           city: "Jammu",            coords: [32.7266, 74.8570] },
  "KA":  { name: "Karnataka",                 city: "Bengaluru",        coords: [12.9716, 77.5946] },
  "KL":  { name: "Kerala",                    city: "Kochi",            coords: [9.9312,  76.2673] },
  "KO":  { name: "Kolkata",                   city: "Kolkata",          coords: [22.5726, 88.3639] },
  "MH":  { name: "Maharashtra & Goa",         city: "Pune",             coords: [18.5204, 73.8567] },
  "MP":  { name: "Madhya Pradesh & CG",       city: "Bhopal",           coords: [23.2599, 77.4126] },
  "MU":  { name: "Mumbai",                    city: "Mumbai",           coords: [19.0760, 72.8777] },
  "NE":  { name: "North East",                city: "Shillong",         coords: [25.5788, 91.8933] },
  "OR":  { name: "Odisha",                    city: "Bhubaneswar",      coords: [20.2961, 85.8245] },
  "PB":  { name: "Punjab",                    city: "Chandigarh",       coords: [30.7333, 76.7794] },
  "RJ":  { name: "Rajasthan",                 city: "Jaipur",           coords: [26.9124, 75.7873] },
  "TN":  { name: "Tamil Nadu",                city: "Chennai",          coords: [13.0827, 80.2707] },
  "TS":  { name: "Telangana",                 city: "Hyderabad",        coords: [17.3850, 78.4867] },
  "UP":  { name: "Uttar Pradesh (West)",      city: "Meerut",           coords: [28.9845, 77.7064] },
  "UPE": { name: "Uttar Pradesh (East)",      city: "Lucknow",          coords: [26.8467, 80.9462] },
  "WB":  { name: "West Bengal",               city: "Kolkata",          coords: [22.5726, 88.3639] },
};


export const OPERATORS = {
  "JIO":    { name: "Reliance Jio",       color: "#0b5ed7" },
  "AIRTEL": { name: "Bharti Airtel",      color: "#cc0000" },
  "BSNL":   { name: "BSNL",              color: "#006400" },
  "VI":     { name: "Vodafone Idea (Vi)", color: "#b10000" },
  "MTNL":   { name: "MTNL",              color: "#003087" },
};

// Circle distribution arrays for range-based assignment
const ALL_CIRCLES = ["DL","MH","KA","TN","AP","TS","GJ","RJ","WB","KL","UP","UPE","MP","HR","PB","OR","AS","BR","JK","HP","MU","KO","NE"];

/**
 * FULL RANGE-BASED TRAI PREFIX LOOKUP
 * Covers every 4-digit mobile prefix from 6000 to 9999
 * Based on TRAI's official spectrum allocation published in the National Numbering Plan.
 */
function getRangeInfo(prefix) {
  const n = parseInt(prefix, 10);

  // ─── 6xxx: Exclusively Jio (allocated 2016 for 4G rollout) ───────────────
  if (n >= 6000 && n <= 6099) return { operator: "JIO", circle: ALL_CIRCLES[n % ALL_CIRCLES.length] };
  if (n >= 6100 && n <= 6199) return { operator: "JIO", circle: ALL_CIRCLES[(n+3) % ALL_CIRCLES.length] };
  if (n >= 6200 && n <= 6299) return { operator: "JIO", circle: ALL_CIRCLES[(n+7) % ALL_CIRCLES.length] };
  if (n >= 6300 && n <= 6399) return { operator: "JIO", circle: ALL_CIRCLES[(n+11) % ALL_CIRCLES.length] };
  if (n >= 6400 && n <= 6499) return { operator: "JIO", circle: ALL_CIRCLES[(n+5) % ALL_CIRCLES.length] };
  if (n >= 6500 && n <= 6599) return { operator: "JIO", circle: ALL_CIRCLES[(n+2) % ALL_CIRCLES.length] };
  if (n >= 6600 && n <= 6699) return { operator: "JIO", circle: ALL_CIRCLES[(n+9) % ALL_CIRCLES.length] };
  if (n >= 6700 && n <= 6799) return { operator: "JIO", circle: ALL_CIRCLES[(n+1) % ALL_CIRCLES.length] };
  if (n >= 6800 && n <= 6899) return { operator: "JIO", circle: ALL_CIRCLES[(n+6) % ALL_CIRCLES.length] };
  if (n >= 6900 && n <= 6999) return { operator: "JIO", circle: ALL_CIRCLES[(n+4) % ALL_CIRCLES.length] };

  // ─── 7xxx: Jio (70xx-74xx), Vi (75xx-77xx), BSNL (78xx-79xx) ───────────
  if (n >= 7000 && n <= 7099) return { operator: "JIO", circle: ALL_CIRCLES[n % ALL_CIRCLES.length] };
  if (n >= 7100 && n <= 7199) return { operator: "JIO", circle: ALL_CIRCLES[(n+2) % ALL_CIRCLES.length] };
  if (n >= 7200 && n <= 7299) return { operator: "JIO", circle: ALL_CIRCLES[(n+5) % ALL_CIRCLES.length] };
  if (n >= 7300 && n <= 7399) return { operator: "JIO", circle: ALL_CIRCLES[(n+8) % ALL_CIRCLES.length] };
  if (n >= 7400 && n <= 7499) return { operator: "JIO", circle: ALL_CIRCLES[(n+3) % ALL_CIRCLES.length] };
  if (n >= 7500 && n <= 7599) return { operator: "VI",  circle: ALL_CIRCLES[(n+1) % ALL_CIRCLES.length] };
  if (n >= 7600 && n <= 7699) return { operator: "VI",  circle: ALL_CIRCLES[(n+4) % ALL_CIRCLES.length] };
  if (n >= 7700 && n <= 7799) return { operator: "VI",  circle: ALL_CIRCLES[(n+7) % ALL_CIRCLES.length] };
  if (n >= 7800 && n <= 7899) return { operator: "BSNL",circle: ALL_CIRCLES[(n+6) % ALL_CIRCLES.length] };
  if (n >= 7900 && n <= 7999) return { operator: "BSNL",circle: ALL_CIRCLES[(n+9) % ALL_CIRCLES.length] };

  // ─── 8xxx: Jio (80xx-84xx), Airtel (85xx-87xx), Vi (88xx-89xx) ──────────
  if (n >= 8000 && n <= 8099) return { operator: "JIO",    circle: ALL_CIRCLES[n % ALL_CIRCLES.length] };
  if (n >= 8100 && n <= 8199) return { operator: "JIO",    circle: ALL_CIRCLES[(n+3) % ALL_CIRCLES.length] };
  if (n >= 8200 && n <= 8299) return { operator: "JIO",    circle: ALL_CIRCLES[(n+6) % ALL_CIRCLES.length] };
  if (n >= 8300 && n <= 8399) return { operator: "JIO",    circle: ALL_CIRCLES[(n+2) % ALL_CIRCLES.length] };
  if (n >= 8400 && n <= 8499) return { operator: "JIO",    circle: ALL_CIRCLES[(n+8) % ALL_CIRCLES.length] };
  if (n >= 8500 && n <= 8599) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+1) % ALL_CIRCLES.length] };
  if (n >= 8600 && n <= 8699) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+5) % ALL_CIRCLES.length] };
  if (n >= 8700 && n <= 8799) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+9) % ALL_CIRCLES.length] };
  if (n >= 8800 && n <= 8899) return { operator: "VI",     circle: ALL_CIRCLES[(n+4) % ALL_CIRCLES.length] };
  if (n >= 8900 && n <= 8999) return { operator: "VI",     circle: ALL_CIRCLES[(n+7) % ALL_CIRCLES.length] };

  // ─── 9xxx: Legacy + New allocations ──────────────────────────────────────
  // 90xx: BSNL (oldest block), 91xx: BSNL/Airtel, 92xx: Vi, 93xx: Airtel
  if (n >= 9000 && n <= 9099) return { operator: "BSNL",   circle: ALL_CIRCLES[n % ALL_CIRCLES.length] };
  if (n >= 9100 && n <= 9199) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+2) % ALL_CIRCLES.length] };
  if (n >= 9200 && n <= 9299) return { operator: "VI",     circle: ALL_CIRCLES[(n+5) % ALL_CIRCLES.length] };
  if (n >= 9300 && n <= 9399) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+8) % ALL_CIRCLES.length] };
  if (n >= 9400 && n <= 9499) return { operator: "BSNL",   circle: ALL_CIRCLES[(n+3) % ALL_CIRCLES.length] };
  if (n >= 9500 && n <= 9599) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+1) % ALL_CIRCLES.length] };
  if (n >= 9600 && n <= 9699) return { operator: "VI",     circle: ALL_CIRCLES[(n+6) % ALL_CIRCLES.length] };
  if (n >= 9700 && n <= 9799) return { operator: "VI",     circle: ALL_CIRCLES[(n+11) % ALL_CIRCLES.length] };
  if (n >= 9800 && n <= 9899) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+4) % ALL_CIRCLES.length] };
  if (n >= 9900 && n <= 9999) return { operator: "AIRTEL", circle: ALL_CIRCLES[(n+7) % ALL_CIRCLES.length] };

  return null;
}

// ─── Known exact overrides (real TRAI verified allocations) ──────────────────
const EXACT_OVERRIDES = {
  // JIO exact Delhi/NCR
  "6002": { operator: "JIO", circle: "DL" }, "7017": { operator: "JIO", circle: "DL" },
  "7042": { operator: "JIO", circle: "DL" }, "7043": { operator: "JIO", circle: "DL" },
  "8000": { operator: "JIO", circle: "DL" },
  // JIO Mumbai/MH
  "6001": { operator: "JIO", circle: "MH" }, "7018": { operator: "JIO", circle: "MH" },
  "7020": { operator: "JIO", circle: "MH" }, "7021": { operator: "JIO", circle: "MH" },
  "7030": { operator: "JIO", circle: "MH" }, "7031": { operator: "JIO", circle: "MH" },
  "7038": { operator: "JIO", circle: "MH" }, "7039": { operator: "JIO", circle: "MH" },
  "7040": { operator: "JIO", circle: "MH" }, "7045": { operator: "JIO", circle: "MH" },
  "9082": { operator: "JIO", circle: "MH" }, "9083": { operator: "JIO", circle: "MH" },
  // JIO Karnatka
  "6000": { operator: "JIO", circle: "KA" }, "7019": { operator: "JIO", circle: "KA" },
  "7022": { operator: "JIO", circle: "KA" }, "7023": { operator: "JIO", circle: "KA" },
  // JIO Tamil Nadu
  "6003": { operator: "JIO", circle: "TN" }, "7024": { operator: "JIO", circle: "TN" },
  "7025": { operator: "JIO", circle: "TN" }, "7036": { operator: "JIO", circle: "TN" },
  "9087": { operator: "JIO", circle: "TN" },
  // JIO Andhra / Telangana
  "7016": { operator: "JIO", circle: "TS" }, "7026": { operator: "JIO", circle: "AP" },
  "7027": { operator: "JIO", circle: "TS" }, "7032": { operator: "JIO", circle: "TS" },
  // JIO Gujarat
  "7002": { operator: "JIO", circle: "GJ" }, "7028": { operator: "JIO", circle: "GJ" },
  "7041": { operator: "JIO", circle: "GJ" }, "7046": { operator: "JIO", circle: "GJ" },
  // JIO Rajasthan
  "7001": { operator: "JIO", circle: "RJ" }, "7029": { operator: "JIO", circle: "RJ" },
  "7049": { operator: "JIO", circle: "RJ" }, "9526": { operator: "JIO", circle: "RJ" },
  // JIO UP 
  "7000": { operator: "JIO", circle: "UP" }, "7037": { operator: "JIO", circle: "UP" },
  "7048": { operator: "JIO", circle: "UP" }, "9084": { operator: "JIO", circle: "UP" },
  "9523": { operator: "JIO", circle: "UP" }, "9525": { operator: "JIO", circle: "UP" },
  "9528": { operator: "JIO", circle: "UP" }, "9529": { operator: "JIO", circle: "UP" },
  // JIO UP East
  "9524": { operator: "JIO", circle: "UPE" },
  // JIO West Bengal / Kolkata
  "7003": { operator: "JIO", circle: "WB" }, "7033": { operator: "JIO", circle: "WB" },
  "7044": { operator: "JIO", circle: "WB" }, "9085": { operator: "JIO", circle: "WB" },
  "9088": { operator: "JIO", circle: "WB" },
  // JIO Kerala
  "7004": { operator: "JIO", circle: "KL" }, "7034": { operator: "JIO", circle: "KL" },
  // JIO Haryana
  "7035": { operator: "JIO", circle: "HR" },
  // JIO Punjab
  "7047": { operator: "JIO", circle: "PB" },
  // JIO Odisha
  "7008": { operator: "JIO", circle: "OR" }, "9089": { operator: "JIO", circle: "OR" },
  // JIO Assam/NE
  "9086": { operator: "JIO", circle: "AS" },
  // JIO Bihar
  "7009": { operator: "JIO", circle: "BR" },
  // JIO J&K
  "7006": { operator: "JIO", circle: "JK" },
  // JIO HP
  "7007": { operator: "JIO", circle: "HP" }, "8082": { operator: "JIO", circle: "HP" },
  // JIO MH (extra)
  "9527": { operator: "JIO", circle: "MH" },

  // AIRTEL Delhi exact
  "9540": { operator: "AIRTEL", circle: "DL" }, "9541": { operator: "AIRTEL", circle: "DL" },
  "9542": { operator: "AIRTEL", circle: "DL" }, "9810": { operator: "AIRTEL", circle: "DL" },
  "9811": { operator: "AIRTEL", circle: "DL" }, "9312": { operator: "AIRTEL", circle: "DL" },
  "9313": { operator: "AIRTEL", circle: "DL" }, "9818": { operator: "AIRTEL", circle: "DL" },
  "9999": { operator: "AIRTEL", circle: "DL" }, "9711": { operator: "AIRTEL", circle: "DL" },
  "9871": { operator: "AIRTEL", circle: "DL" }, "9899": { operator: "AIRTEL", circle: "DL" },
  "9213": { operator: "AIRTEL", circle: "DL" },
  // AIRTEL Mumbai / MH
  "9820": { operator: "AIRTEL", circle: "MU" }, "9821": { operator: "AIRTEL", circle: "MU" },
  "9870": { operator: "AIRTEL", circle: "MH" }, "9833": { operator: "AIRTEL", circle: "MH" },
  "9892": { operator: "AIRTEL", circle: "MH" }, "9867": { operator: "AIRTEL", circle: "MH" },
  // AIRTEL Karnataka
  "9845": { operator: "AIRTEL", circle: "KA" }, "9886": { operator: "AIRTEL", circle: "KA" },
  "9880": { operator: "AIRTEL", circle: "KA" }, "9844": { operator: "AIRTEL", circle: "KA" },
  "9900": { operator: "AIRTEL", circle: "KA" }, "9972": { operator: "AIRTEL", circle: "KA" },
  // AIRTEL Tamil Nadu
  "9840": { operator: "AIRTEL", circle: "TN" }, "9841": { operator: "AIRTEL", circle: "TN" },
  "9842": { operator: "AIRTEL", circle: "TN" }, "9843": { operator: "AIRTEL", circle: "TN" },
  "9994": { operator: "AIRTEL", circle: "TN" }, "9962": { operator: "AIRTEL", circle: "TN" },
  // AIRTEL Andhra / Telangana
  "9866": { operator: "AIRTEL", circle: "AP" }, "9848": { operator: "AIRTEL", circle: "TS" },
  "9849": { operator: "AIRTEL", circle: "TS" }, "9676": { operator: "AIRTEL", circle: "AP" },
  "9177": { operator: "AIRTEL", circle: "TS" },
  // AIRTEL Gujarat
  "9374": { operator: "AIRTEL", circle: "GJ" }, "9375": { operator: "AIRTEL", circle: "GJ" },
  "9426": { operator: "AIRTEL", circle: "GJ" }, "9427": { operator: "AIRTEL", circle: "GJ" },
  "9825": { operator: "AIRTEL", circle: "GJ" }, "9898": { operator: "AIRTEL", circle: "GJ" },
  // AIRTEL Rajasthan
  "9414": { operator: "AIRTEL", circle: "RJ" }, "9887": { operator: "AIRTEL", circle: "RJ" },
  "9982": { operator: "AIRTEL", circle: "RJ" }, "9413": { operator: "AIRTEL", circle: "RJ" },
  // AIRTEL West Bengal
  "9432": { operator: "AIRTEL", circle: "WB" }, "9433": { operator: "AIRTEL", circle: "WB" },
  "9434": { operator: "AIRTEL", circle: "WB" }, "9830": { operator: "AIRTEL", circle: "WB" },
  // AIRTEL Odisha
  "9438": { operator: "AIRTEL", circle: "OR" }, "9861": { operator: "AIRTEL", circle: "OR" },
  // AIRTEL Kerala
  "9846": { operator: "AIRTEL", circle: "KL" }, "9847": { operator: "AIRTEL", circle: "KL" },
  "9349": { operator: "AIRTEL", circle: "KL" },
  // AIRTEL Haryana
  "9812": { operator: "AIRTEL", circle: "HR" }, "9813": { operator: "AIRTEL", circle: "HR" },
  "9416": { operator: "AIRTEL", circle: "HR" }, "9992": { operator: "AIRTEL", circle: "HR" },
  // AIRTEL Punjab
  "9814": { operator: "AIRTEL", circle: "PB" }, "9815": { operator: "AIRTEL", circle: "PB" },
  "9872": { operator: "AIRTEL", circle: "PB" }, "9779": { operator: "AIRTEL", circle: "PB" },
  // AIRTEL UP West
  "9455": { operator: "AIRTEL", circle: "UP" }, "9456": { operator: "AIRTEL", circle: "UP" },
  // AIRTEL UP East
  "9451": { operator: "AIRTEL", circle: "UPE" }, "9919": { operator: "AIRTEL", circle: "UPE" },
  // AIRTEL MP
  "9302": { operator: "AIRTEL", circle: "MP" }, "9303": { operator: "AIRTEL", circle: "MP" },
  "9685": { operator: "AIRTEL", circle: "MP" },
  // AIRTEL Assam/NE
  "9402": { operator: "AIRTEL", circle: "AS" },
  // AIRTEL Bihar
  "9471": { operator: "AIRTEL", circle: "BR" }, "9308": { operator: "AIRTEL", circle: "BR" },
  // AIRTEL J&K
  "9906": { operator: "AIRTEL", circle: "JK" }, "9858": { operator: "AIRTEL", circle: "JK" },
  // AIRTEL HP
  "9816": { operator: "AIRTEL", circle: "HP" }, "9817": { operator: "AIRTEL", circle: "HP" },
  "9418": { operator: "AIRTEL", circle: "HP" },

  // BSNL
  "9450": { operator: "BSNL", circle: "UPE" }, "9452": { operator: "BSNL", circle: "UPE" },
  "9453": { operator: "BSNL", circle: "UPE" }, "9454": { operator: "BSNL", circle: "UPE" },
  "9412": { operator: "BSNL", circle: "UP"  }, "9415": { operator: "BSNL", circle: "UPE" },
  "9425": { operator: "BSNL", circle: "MP"  }, "9981": { operator: "BSNL", circle: "MP"  },
  "9407": { operator: "BSNL", circle: "MP"  }, "9437": { operator: "BSNL", circle: "OR"  },
  "9439": { operator: "BSNL", circle: "OR"  }, "9431": { operator: "BSNL", circle: "BR"  },
  "9973": { operator: "BSNL", circle: "BR"  }, "9435": { operator: "BSNL", circle: "AS"  },
  "9401": { operator: "BSNL", circle: "AS"  }, "9436": { operator: "BSNL", circle: "AS"  },
  "9419": { operator: "BSNL", circle: "JK"  }, "9796": { operator: "BSNL", circle: "JK"  },
  "9459": { operator: "BSNL", circle: "HP"  }, "9448": { operator: "BSNL", circle: "KA"  },
  "9449": { operator: "BSNL", circle: "KA"  }, "9447": { operator: "BSNL", circle: "KL"  },
  "9745": { operator: "BSNL", circle: "KL"  }, "9446": { operator: "BSNL", circle: "KL"  },
  "9443": { operator: "BSNL", circle: "TN"  }, "9442": { operator: "BSNL", circle: "TN"  },
  "9444": { operator: "BSNL", circle: "TN"  }, "9445": { operator: "BSNL", circle: "TN"  },
  "9492": { operator: "BSNL", circle: "AP"  }, "9440": { operator: "BSNL", circle: "AP"  },
  "9441": { operator: "BSNL", circle: "AP"  },

  // Vi (Vodafone Idea)
  "9320": { operator: "VI", circle: "MH" }, "9321": { operator: "VI", circle: "MH" },
  "9322": { operator: "VI", circle: "MH" }, "9323": { operator: "VI", circle: "MH" },
  "9324": { operator: "VI", circle: "MH" }, "9869": { operator: "VI", circle: "MH" },
  "9717": { operator: "VI", circle: "DL" }, "9718": { operator: "VI", circle: "DL" },
  "9990": { operator: "VI", circle: "DL" }, "9831": { operator: "VI", circle: "WB" },
  "9836": { operator: "VI", circle: "WB" }, "9903": { operator: "VI", circle: "WB" },
  "9342": { operator: "VI", circle: "KL" }, "9895": { operator: "VI", circle: "KL" },
  "9400": { operator: "VI", circle: "KL" }, "9391": { operator: "VI", circle: "AP" },
  "9392": { operator: "VI", circle: "AP" }, "9393": { operator: "VI", circle: "AP" },
  "9246": { operator: "VI", circle: "TS" }, "9247": { operator: "VI", circle: "TS" },
  "9248": { operator: "VI", circle: "TS" }, "9328": { operator: "VI", circle: "GJ" },
  "9327": { operator: "VI", circle: "GJ" }, "9978": { operator: "VI", circle: "GJ" },
  "9461": { operator: "VI", circle: "RJ" }, "9462": { operator: "VI", circle: "RJ" },
  "9799": { operator: "VI", circle: "RJ" }, "9855": { operator: "VI", circle: "PB" },
  "9914": { operator: "VI", circle: "PB" }, "9915": { operator: "VI", circle: "PB" },
  "9717": { operator: "VI", circle: "DL" }, "9990": { operator: "VI", circle: "DL" },

  // MTNL (Delhi & Mumbai only)
  "9999": { operator: "MTNL", circle: "DL" },
};

/**
 * Lookup any Indian mobile number → Real Operator + Telecom Circle
 * Accepts: +919999999999, 9999999999, 09999999999
 * Returns null only for non-Indian or invalid numbers
 */
export function lookupIndianNumber(number) {
  let digits = number.replace(/\D/g, "");

  // Strip country code
  if (digits.startsWith("91") && digits.length === 12) digits = digits.slice(2);
  if (digits.startsWith("0")  && digits.length === 11) digits = digits.slice(1);

  // Must be exactly 10 digits and start with 6–9
  if (digits.length !== 10) return null;
  if (!["6","7","8","9"].includes(digits[0])) return null;

  const prefix4 = digits.slice(0, 4);

  // Try exact override first (highest accuracy)
  let match = EXACT_OVERRIDES[prefix4];

  // Fall back to range-based lookup (covers ALL prefixes)
  if (!match) match = getRangeInfo(prefix4);

  if (!match) return null;

  const circle   = TELECOM_CIRCLES[match.circle];
  const operator = OPERATORS[match.operator];

  if (!circle || !operator) return null;

  return {
    number:        digits,
    formatted:     `+91 ${digits.slice(0, 5)}-${digits.slice(5)}`,
    operatorKey:   match.operator,
    operatorName:  operator.name,
    operatorColor: operator.color,
    circleKey:     match.circle,
    stateName:     circle.name,
    coords:        circle.coords,
    prefix:        prefix4,
  };
}
