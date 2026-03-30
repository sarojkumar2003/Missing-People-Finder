export default function Notifications() {
  const notifications = [
    {
      id: 1,
      title: "Match Found",
      message: "A possible match has been found for your uploaded case.",
      time: "2 hours ago",
      type: "success",
    },
    {
      id: 2,
      title: "Verification Pending",
      message: "Police verification is currently in progress.",
      time: "5 hours ago",
      type: "warning",
    },
    {
      id: 3,
      title: "Case Updated",
      message: "Your case details were updated successfully.",
      time: "1 day ago",
      type: "info",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-6">
      <div className="max-w-4xl mx-auto bg-white shadow-md rounded-2xl p-8">

        {/* Heading */}
        <h1 className="text-3xl font-bold text-purple-700 mb-6">
          Notifications
        </h1>

        {/* Notification List */}
        <div className="space-y-4">
          {notifications.map((item) => (
            <div
              key={item.id}
              className="border rounded-xl p-4 hover:shadow-md transition bg-gray-50"
            >
              <div className="flex justify-between items-start">

                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {item.title}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {item.message}
                  </p>
                </div>

                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    item.type === "success"
                      ? "bg-green-100 text-green-700"
                      : item.type === "warning"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {item.type}
                </span>
              </div>

              <p className="text-xs text-gray-400 mt-3">{item.time}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}