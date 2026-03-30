import { useState } from "react";
import { getCaseStatus } from "../../services/caseService";

export default function TrackStatus() {

  const [caseId, setCaseId] = useState("");
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!caseId) {
      setError("Please enter a Case ID");
      return;
    }

    try {

      setLoading(true);
      setError("");

      const result = await getCaseStatus(caseId);

      setCaseData(result);

    } catch (err) {

      setError("Case not found");
      setCaseData(null);

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">

      <h2 className="text-2xl font-bold mb-6">
        Track Missing Person Case
      </h2>

      {/* Search Form */}
      <form
        onSubmit={handleSearch}
        className="bg-white shadow-md rounded-lg p-6 space-y-4"
      >

        <div>
          <label className="block font-medium mb-1">
            Enter Case ID
          </label>

          <input
            type="text"
            value={caseId}
            onChange={(e) => setCaseId(e.target.value)}
            placeholder="Enter Case ID"
            className="w-full border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <button
          type="submit"
          className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700"
        >
          {loading ? "Searching..." : "Track Status"}
        </button>

      </form>

      {/* Error */}
      {error && (
        <p className="text-red-500 mt-4">{error}</p>
      )}

      {/* Case Result */}
      {caseData && (
        <div className="mt-6 bg-white shadow-md rounded-lg p-6">

          <h3 className="text-lg font-semibold mb-4">
            Case Details
          </h3>

          <p>
            <strong>Name:</strong> {caseData.name}
          </p>

          <p>
            <strong>Age:</strong> {caseData.age}
          </p>

          <p>
            <strong>Last Seen Location:</strong> {caseData.lastSeenLocation}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            <span className="text-purple-600 font-medium">
              {caseData.status}
            </span>
          </p>

        </div>
      )}

    </div>
  );
}