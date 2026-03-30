import api from "../config/apiConfig";

// Get all notifications
export const getNotifications = async () => {
  try {

    const res = await api.get("/notifications");

    return res.data;

  } catch (error) {

    console.error("Failed to fetch notifications:", error);
    throw error;

  }
};


// Get notification by ID
export const getNotificationById = async (id) => {
  try {

    const res = await api.get(`/notifications/${id}`);

    return res.data;

  } catch (error) {

    console.error("Failed to fetch notification:", error);
    throw error;

  }
};


// Create notification
export const createNotification = async (data) => {
  try {

    const res = await api.post("/notifications", data);

    return res.data;

  } catch (error) {

    console.error("Failed to create notification:", error);
    throw error;

  }
};


// Mark notification as read
export const markAsRead = async (id) => {
  try {

    const res = await api.put(`/notifications/${id}/read`);

    return res.data;

  } catch (error) {

    console.error("Failed to mark notification as read:", error);
    throw error;

  }
};


// Delete notification
export const deleteNotification = async (id) => {
  try {

    const res = await api.delete(`/notifications/${id}`);

    return res.data;

  } catch (error) {

    console.error("Failed to delete notification:", error);
    throw error;

  }
};