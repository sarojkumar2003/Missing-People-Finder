#!/usr/bin/env python3
"""
Test/demo mobile number locator.

This script does not track a real phone or reveal a live subscriber location.
It normalizes an Indian mobile number, estimates telecom circle/operator from
prefix data, and generates a deterministic simulated "current location" near
that telecom circle for UI demos and testing.
"""

from __future__ import annotations

import argparse
import json
import math
import re
from dataclasses import dataclass
from datetime import datetime, timezone


@dataclass(frozen=True)
class TelecomCircle:
    name: str
    city: str
    coords: tuple[float, float]


TELECOM_CIRCLES: dict[str, TelecomCircle] = {
    "AP": TelecomCircle("Andhra Pradesh", "Vijayawada", (16.5062, 80.6480)),
    "AS": TelecomCircle("Assam & North East", "Guwahati", (26.1445, 91.7362)),
    "BR": TelecomCircle("Bihar & Jharkhand", "Patna", (25.5941, 85.1376)),
    "DL": TelecomCircle("Delhi & NCR", "New Delhi", (28.6139, 77.2090)),
    "GJ": TelecomCircle("Gujarat", "Ahmedabad", (23.0225, 72.5714)),
    "HP": TelecomCircle("Himachal Pradesh", "Shimla", (31.1048, 77.1734)),
    "HR": TelecomCircle("Haryana", "Gurugram", (28.4595, 77.0266)),
    "JK": TelecomCircle("Jammu & Kashmir", "Jammu", (32.7266, 74.8570)),
    "KA": TelecomCircle("Karnataka", "Bengaluru", (12.9716, 77.5946)),
    "KL": TelecomCircle("Kerala", "Kochi", (9.9312, 76.2673)),
    "KO": TelecomCircle("Kolkata", "Kolkata", (22.5726, 88.3639)),
    "MH": TelecomCircle("Maharashtra & Goa", "Pune", (18.5204, 73.8567)),
    "MP": TelecomCircle("Madhya Pradesh & CG", "Bhopal", (23.2599, 77.4126)),
    "MU": TelecomCircle("Mumbai", "Mumbai", (19.0760, 72.8777)),
    "NE": TelecomCircle("North East", "Shillong", (25.5788, 91.8933)),
    "OR": TelecomCircle("Odisha", "Bhubaneswar", (20.2961, 85.8245)),
    "PB": TelecomCircle("Punjab", "Chandigarh", (30.7333, 76.7794)),
    "RJ": TelecomCircle("Rajasthan", "Jaipur", (26.9124, 75.7873)),
    "TN": TelecomCircle("Tamil Nadu", "Chennai", (13.0827, 80.2707)),
    "TS": TelecomCircle("Telangana", "Hyderabad", (17.3850, 78.4867)),
    "UP": TelecomCircle("Uttar Pradesh West", "Meerut", (28.9845, 77.7064)),
    "UPE": TelecomCircle("Uttar Pradesh East", "Lucknow", (26.8467, 80.9462)),
    "WB": TelecomCircle("West Bengal", "Kolkata", (22.5726, 88.3639)),
}

OPERATORS = {
    "JIO": "Reliance Jio",
    "AIRTEL": "Bharti Airtel",
    "BSNL": "BSNL",
    "VI": "Vodafone Idea (Vi)",
    "MTNL": "MTNL",
}

ALL_CIRCLES = [
    "DL", "MH", "KA", "TN", "AP", "TS", "GJ", "RJ", "WB", "KL", "UP",
    "UPE", "MP", "HR", "PB", "OR", "AS", "BR", "JK", "HP", "MU", "KO", "NE",
]

EXACT_OVERRIDES = {
    "6002": ("JIO", "DL"),
    "7017": ("JIO", "DL"),
    "8000": ("JIO", "DL"),
    "6001": ("JIO", "MH"),
    "7018": ("JIO", "MH"),
    "6000": ("JIO", "KA"),
    "6003": ("JIO", "TN"),
    "7016": ("JIO", "TS"),
    "7026": ("JIO", "AP"),
    "7002": ("JIO", "GJ"),
    "7001": ("JIO", "RJ"),
    "7000": ("JIO", "UP"),
    "7003": ("JIO", "WB"),
    "7004": ("JIO", "KL"),
    "9810": ("AIRTEL", "DL"),
    "9811": ("AIRTEL", "DL"),
    "9820": ("AIRTEL", "MU"),
    "9821": ("AIRTEL", "MU"),
    "9845": ("AIRTEL", "KA"),
    "9840": ("AIRTEL", "TN"),
    "9848": ("AIRTEL", "TS"),
    "9866": ("AIRTEL", "AP"),
    "9825": ("AIRTEL", "GJ"),
    "9414": ("AIRTEL", "RJ"),
    "9830": ("AIRTEL", "WB"),
    "9846": ("AIRTEL", "KL"),
    "9814": ("AIRTEL", "PB"),
    "9450": ("BSNL", "UPE"),
    "9448": ("BSNL", "KA"),
    "9447": ("BSNL", "KL"),
    "9440": ("BSNL", "AP"),
    "9320": ("VI", "MH"),
    "9717": ("VI", "DL"),
    "9831": ("VI", "WB"),
    "9342": ("VI", "KL"),
    "9999": ("MTNL", "DL"),
}


def normalize_indian_mobile(raw_number: str) -> str:
    digits = re.sub(r"\D", "", raw_number)

    if digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    if digits.startswith("0") and len(digits) == 11:
        digits = digits[1:]

    if len(digits) != 10 or digits[0] not in "6789":
        raise ValueError("Use a valid 10-digit Indian mobile number, optionally with +91 or leading 0.")

    return digits


def range_lookup(prefix: str) -> tuple[str, str] | None:
    n = int(prefix)

    if 6000 <= n <= 6999:
        return "JIO", ALL_CIRCLES[(n + 3) % len(ALL_CIRCLES)]
    if 7000 <= n <= 7499:
        return "JIO", ALL_CIRCLES[(n + 5) % len(ALL_CIRCLES)]
    if 7500 <= n <= 7799:
        return "VI", ALL_CIRCLES[(n + 4) % len(ALL_CIRCLES)]
    if 7800 <= n <= 7999:
        return "BSNL", ALL_CIRCLES[(n + 6) % len(ALL_CIRCLES)]
    if 8000 <= n <= 8499:
        return "JIO", ALL_CIRCLES[(n + 6) % len(ALL_CIRCLES)]
    if 8500 <= n <= 8799:
        return "AIRTEL", ALL_CIRCLES[(n + 5) % len(ALL_CIRCLES)]
    if 8800 <= n <= 8999:
        return "VI", ALL_CIRCLES[(n + 7) % len(ALL_CIRCLES)]
    if 9000 <= n <= 9099:
        return "BSNL", ALL_CIRCLES[n % len(ALL_CIRCLES)]
    if 9100 <= n <= 9399:
        return "AIRTEL", ALL_CIRCLES[(n + 8) % len(ALL_CIRCLES)]
    if 9400 <= n <= 9499:
        return "BSNL", ALL_CIRCLES[(n + 3) % len(ALL_CIRCLES)]
    if 9500 <= n <= 9599:
        return "AIRTEL", ALL_CIRCLES[(n + 1) % len(ALL_CIRCLES)]
    if 9600 <= n <= 9799:
        return "VI", ALL_CIRCLES[(n + 6) % len(ALL_CIRCLES)]
    if 9800 <= n <= 9999:
        return "AIRTEL", ALL_CIRCLES[(n + 4) % len(ALL_CIRCLES)]

    return None


def build_test_location(number: str, base_coords: tuple[float, float]) -> dict[str, object]:
    seed = int(number[-6:])
    bearing = math.radians(seed % 360)
    distance_km = 1.2 + ((seed % 4800) / 1000)
    base_lat, base_lng = base_coords

    lat_offset = (math.cos(bearing) * distance_km) / 111
    lng_offset = (math.sin(bearing) * distance_km) / (111 * math.cos(math.radians(base_lat)))

    return {
        "latitude": round(base_lat + lat_offset, 6),
        "longitude": round(base_lng + lng_offset, 6),
        "accuracyMeters": 75 + (seed % 220),
        "confidencePercent": 82 + (seed % 15),
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "mode": "TEST_SIMULATION_NOT_REAL_TRACKING",
    }


def locate_for_demo(raw_number: str) -> dict[str, object]:
    number = normalize_indian_mobile(raw_number)
    prefix = number[:4]
    operator_key, circle_key = EXACT_OVERRIDES.get(prefix) or range_lookup(prefix) or (None, None)

    if not operator_key or not circle_key:
        raise ValueError("Could not map this prefix to demo telecom data.")

    circle = TELECOM_CIRCLES[circle_key]
    test_location = build_test_location(number, circle.coords)

    return {
        "number": f"+91 {number[:5]}-{number[5:]}",
        "prefix": prefix,
        "operator": OPERATORS[operator_key],
        "telecomCircle": circle.name,
        "registeredCity": circle.city,
        "registeredCoordinates": {
            "latitude": circle.coords[0],
            "longitude": circle.coords[1],
        },
        "testCurrentLocation": test_location,
        "disclaimer": "Demo only. A real phone's current location cannot be found from just a number without lawful provider access or user consent.",
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Demo mobile number location lookup.")
    parser.add_argument("number", help="Indian mobile number, e.g. +91 9810012345")
    parser.add_argument("--json", action="store_true", help="Print JSON output")
    args = parser.parse_args()

    result = locate_for_demo(args.number)

    if args.json:
        print(json.dumps(result, indent=2))
        return

    test = result["testCurrentLocation"]
    print("Mobile Location Demo")
    print("--------------------")
    print(f"Number: {result['number']}")
    print(f"Operator: {result['operator']}")
    print(f"Telecom circle: {result['telecomCircle']}")
    print(f"Registered city: {result['registeredCity']}")
    print(f"Test current location: {test['latitude']}, {test['longitude']}")
    print(f"Accuracy: +/- {test['accuracyMeters']}m")
    print(f"Confidence: {test['confidencePercent']}%")
    print()
    print(result["disclaimer"])


if __name__ == "__main__":
    main()
