import { useEffect, useState } from "react";
import { getNotifications } from "../../services/notificationService";

export default function Notifications() {

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchNotifications = async () => {

      try {

        const res = await getNotifications();
        setNotifications(res);

      } catch (error) {

        console.error("Failed to load notifications");

      } finally {

        setLoading(false);

      }

    };

    fetchNotifications();

  }, []);

  return (
    <div className="p-6 max-w-4xl mx-auto">

      <h2 className="text-2xl font-bold mb-6">
        Notifications
      </h2>

      {loading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p className="text-gray-500">
          No notifications available
        </p>
      ) : (

        <div className="space-y-4">

          {notifications.map((note) => (

            <div
              key={note.id}
              className="bg-white shadow-md rounded-lg p-4 border-l-4 border-purple-600"
            >

              <h3 className="font-semibold">
                {note.title}
              </h3>

              <p className="text-gray-600 text-sm mt-1">
                {note.message}
              </p>

              <p className="text-xs text-gray-400 mt-2">
                {note.date}
              </p>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}