import { useState } from "react";

export default function SearchPerson() {
  const [query, setQuery] = useState("");

  const results = [
    {
      id: "CASE-101",
      name: "Rahul Sharma",
      city: "Jaipur",
      status: "Matched",
    },
    {
      id: "CASE-102",
      name: "Anita Verma",
      city: "Delhi",
      status: "Under Verification",
    },
  ];

  const filteredResults = results.filter(
    (item) =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.id.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-6">
      <div className="max-w-5xl mx-auto bg-white shadow-md rounded-2xl p-8">

        {/* Heading */}
        <h1 className="text-3xl font-bold text-purple-700 mb-6">
          Search Person
        </h1>

        {/* Search Input */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search by name or case ID..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        {/* Results */}
        <div className="space-y-4">
          {filteredResults.length > 0 ? (
            filteredResults.map((person) => (
              <div
                key={person.id}
                className="border rounded-xl p-4 hover:shadow-md transition bg-gray-50"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">

                  <div>
                    <h2 className="text-lg font-semibold text-gray-800">
                      {person.name}
                    </h2>
                    <p className="text-sm text-gray-600">
                      Case ID: {person.id}
                    </p>
                    <p className="text-sm text-gray-500">
                      City: {person.city}
                    </p>
                  </div>

                  <div className="mt-3 md:mt-0 flex items-center gap-3">
                    <span
                      className={`px-3 py-1 text-xs rounded-full ${
                        person.status === "Matched"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {person.status}
                    </span>

                    <button className="px-4 py-1 bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition">
                      View
                    </button>
                  </div>

                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-center">
              No matching person found.
            </p>
          )}
        </div>

      </div>
    </div>
  );
}