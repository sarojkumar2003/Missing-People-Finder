import { useEffect, useState } from "react";
import { getCurrentUser } from "../../services/authService";
import { updateUserProfile } from "../../services/userService";

export default function Profile() {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    bio: "",
    organization: "",
    address: ""
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {

    const fetchUser = async () => {
      try {

        const res = await getCurrentUser();
        setUser(res.data);
        setFormData({
          name: res.data.name || "",
          phone: res.data.phone || "",
          bio: res.data.bio || "",
          organization: res.data.organization || "",
          address: res.data.address || ""
        });

      } catch (error) {
        console.error("Failed to load user profile");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();

  }, []);

  const handleEditClick = () => {
    setIsEditing(true);
    setError("");
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    // Reset form to current user data
    setFormData({
      name: user.name || "",
      phone: user.phone || "",
      bio: user.bio || "",
      organization: user.organization || "",
      address: user.address || ""
    });
    setError("");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError("");
    try {
      const res = await updateUserProfile(formData);
      setUser(res.data);
      setIsEditing(false);
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-6 pb-12">

      <div className="max-w-4xl mx-auto bg-white shadow-md rounded-2xl p-8">

        {/* Heading */}
        <h1 className="text-3xl font-bold text-purple-700 mb-6">
          My Profile
        </h1>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Profile Section */}
        <div className="flex flex-col md:flex-row gap-8 items-center md:items-start">

          {/* Profile Avatar */}
          <div className="w-36 h-36 shrink-0 rounded-full bg-purple-100 flex items-center justify-center text-purple-700 text-4xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>

          {/* User Info */}
          <div className="flex-1 w-full space-y-4">

            {/* Read-Only Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Email (Read Only)</p>
                <h2 className="text-base font-semibold text-gray-800">
                  {user?.email}
                </h2>
              </div>

              <div>
                <p className="text-sm text-gray-500">Role</p>
                <h2 className="text-base font-semibold text-gray-800 capitalize">
                  {user?.role}
                </h2>
              </div>
            </div>
            
            <hr className="my-4 border-gray-100" />
            
            {/* Editable Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Name */}
              <div>
                <p className="text-sm text-gray-500 mb-1">Full Name</p>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    required
                  />
                ) : (
                  <h2 className="text-lg font-semibold text-gray-800">{user?.name}</h2>
                )}
              </div>
              
              {/* Phone */}
              <div>
                <p className="text-sm text-gray-500 mb-1">Phone</p>
                {isEditing ? (
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    placeholder="Enter phone number"
                  />
                ) : (
                  <h2 className="text-lg font-semibold text-gray-800">{user?.phone || "Not provided"}</h2>
                )}
              </div>

              {/* Organization */}
              <div>
                <p className="text-sm text-gray-500 mb-1">Organization</p>
                {isEditing ? (
                  <input
                    type="text"
                    name="organization"
                    value={formData.organization}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    placeholder="Enter organization (optional)"
                  />
                ) : (
                  <h2 className="text-lg font-semibold text-gray-800">{user?.organization || "Not provided"}</h2>
                )}
              </div>
              
              {/* Address */}
              <div className="md:col-span-2">
                <p className="text-sm text-gray-500 mb-1">Address</p>
                {isEditing ? (
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    placeholder="Enter address (optional)"
                  />
                ) : (
                  <h2 className="text-lg font-semibold text-gray-800">{user?.address || "Not provided"}</h2>
                )}
              </div>

              {/* Bio */}
              <div className="md:col-span-2">
                <p className="text-sm text-gray-500 mb-1">Bio</p>
                {isEditing ? (
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows="3"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                    placeholder="Tell us about yourself (optional)"
                  />
                ) : (
                  <p className="text-base text-gray-800">{user?.bio || "No bio provided"}</p>
                )}
              </div>

            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex gap-4">
          
          {isEditing ? (
            <>
              <button 
                onClick={handleSave}
                disabled={isSaving}
                className="px-6 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition disabled:opacity-50"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
              <button 
                onClick={handleCancelClick}
                disabled={isSaving}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition disabled:opacity-50"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={handleEditClick}
                className="px-6 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition"
              >
                Edit Profile
              </button>

              <button
                onClick={() => {
                  localStorage.removeItem("token");
                  window.location.href = "/login";
                }}
                className="px-6 py-2 border border-purple-700 text-purple-700 rounded-lg hover:bg-purple-700 hover:text-white transition"
              >
                Logout
              </button>
            </>
          )}

        </div>

      </div>

    </div>
  );
}