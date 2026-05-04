import { useState, useEffect } from "react";
import { getAllUsers, createUser, updateUser, deleteUser } from "../../services/adminService";
import { generateRegOptions, verifyRegResponse } from "../../services/authService";
import { startRegistration } from "@simplewebauthn/browser";
import { ShieldPlus, UserPlus, X, Trash2, Search, Edit2, Filter, Power } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import useAuth from "../../hooks/useAuth";

export default function ManageUsers({ forcedRole }) {
  const { user: currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const roleFilter = forcedRole || searchParams.get("role");
  
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // 'create' or 'edit'
  const [editingUserId, setEditingUserId] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "user"
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getAllUsers();
      setUsers(res.data || []);
    } catch (err) {
      console.error("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = async (user) => {
    if (user._id === currentUser?.id) {
        alert("You cannot modify your own account status.");
        return;
    }
    // Default to true if somehow undefined in legacy records
    const newStatus = user.isActive === false ? true : false;
    const action = newStatus ? "enable" : "disable";
    if (window.confirm(`Are you sure you want to ${action} this account? Disabled users cannot log in.`)) {
      try {
        await updateUser(user._id, { isActive: newStatus });
        fetchUsers();
      } catch (err) {
        alert(`Failed to ${action} account.`);
      }
    }
  };

  const handleDelete = async (userId) => {
    if (userId === currentUser?.id) {
        alert("You cannot delete your own account.");
        return;
    }
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await deleteUser(userId);
        fetchUsers();
      } catch (err) {
        alert("Failed to delete user.");
      }
    }
  };

  const handleEditClick = (userToEdit) => {
      setModalMode("edit");
      setEditingUserId(userToEdit._id);
      setFormData({
          name: userToEdit.name || "",
          email: userToEdit.email || "",
          phone: userToEdit.phone || "",
          password: "", // Password left blank when editing unless they want to change it (backend must support optional pw)
          role: userToEdit.role || "user"
      });
      setError("");
      setSuccess("");
      setShowModal(true);
  };

  const handleCreateClick = () => {
      setModalMode("create");
      setEditingUserId(null);
      setFormData({
        name: "",
        email: "",
        phone: "",
        password: "",
        role: "user"
      });
      setError("");
      setSuccess("");
      setShowModal(true);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    // Name Validation
    if (formData.name.length < 5) {
        setError("Name must be at least 5 characters long");
        setIsSubmitting(false);
        return;
    }
    const nameRegex = /^(?=.*[a-zA-Z])[a-zA-Z0-9 ]+$/;
    if (!nameRegex.test(formData.name)) {
        setError("Name must contain at least one letter and no special characters");
        setIsSubmitting(false);
        return;
    }

    // Password Validation (only on create or if password field is not empty on edit)
    if (modalMode === "create" || (modalMode === "edit" && formData.password)) {
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
        if (!passwordRegex.test(formData.password)) {
            setError("Password must be at least 8 characters long and contain both letters and numbers");
            setIsSubmitting(false);
            return;
        }
    }

    try {
        if (modalMode === "create") {
            const res = await createUser(formData);
            
            if (formData.role === 'police' || formData.role === 'admin') {
                setSuccess("Account created. Please register fingerprint to secure the account...");
                const newUserId = res.data.id;
                
                const regOptions = await generateRegOptions(newUserId);
                let regResp;
                try {
                    regResp = await startRegistration({ optionsJSON: regOptions.options });
                } catch (webAuthnErr) {
                    throw new Error("Biometric enrollment failed or was canceled.");
                }
                
                await verifyRegResponse({ userId: newUserId, credentialData: regResp });
                setSuccess("User account & biometrics registered securely!");
            } else {
                setSuccess("User account created securely!");
            }
        } else {
            // Remove password from payload if it's empty during edit
            const submitData = { ...formData };
            if (!submitData.password) {
                delete submitData.password;
            }
            await updateUser(editingUserId, submitData);
            setSuccess("User account updated successfully!");
        }
      
      fetchUsers();
      // Reset form on success
      setTimeout(() => {
        setShowModal(false);
        setFormData({ name: "", email: "", phone: "", password: "", role: "user" });
        setSuccess("");
      }, 1500);
    } catch (err) {
      setError(err.message || `Failed to ${modalMode} user. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.name.toLowerCase().includes(search.toLowerCase()) ||
                         user.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter ? user.role === roleFilter : true;
    return matchesSearch && matchesRole;
  });

  return (
    <AdminLayout title={`Manage ${roleFilter ? roleFilter.charAt(0).toUpperCase() + roleFilter.slice(1) + 's' : 'Users'}`}>
      <div className="workstation-card p-6 sm:p-8">

        {/* Header & Quick Action */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
              {roleFilter ? `${roleFilter.charAt(0).toUpperCase() + roleFilter.slice(1)} Directory` : 'User Directory'}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
                {roleFilter ? `Managing all registered ${roleFilter} accounts.` : 'View and manage all platform accounts.'}
            </p>
          </div>
          
          <button 
            onClick={handleCreateClick}
            className="btn-workstation btn-workstation-primary"
          >
            <UserPlus size={18} />
            Add New {roleFilter ? roleFilter.charAt(0).toUpperCase() + roleFilter.slice(1) : 'User'}
          </button>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition"
            />
          </div>
          <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600">
            <Filter size={16} />
            <span>Role: {roleFilter || 'All'}</span>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="premium-table">

            <thead>
              <tr>
                <th>User Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                        <span className="text-sm text-slate-500 font-medium">Loading records...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-slate-50 transition-colors">
  
                    <td className="font-semibold text-slate-800">
                      {user.name}
                    </td>
  
                    <td className="text-slate-500">
                      {user.email}
                    </td>
  
                    <td>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wider ${
                          user.isSuperAdmin 
                            ? "bg-purple-100 text-purple-700 border-purple-200"
                            : user.role === "admin"
                            ? "bg-purple-100 text-purple-700 border-purple-200"
                            : user.role === "police"
                            ? "bg-blue-100 text-blue-700 border-blue-200"
                            : "bg-emerald-100 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {user.isSuperAdmin ? "SUPER ADMIN" : user.role}
                      </span>
                    </td>
  
                    <td className="flex justify-end gap-2">
                       <button 
                        onClick={() => handleToggleActive(user)}
                        className={`p-2 rounded-lg transition ${
                          user.isActive === false 
                          ? 'text-rose-500 bg-rose-50 hover:bg-rose-100' 
                          : 'text-emerald-500 bg-emerald-50 hover:bg-emerald-100'
                        }`}
                        title={user.isActive === false ? "Account Disabled (Click to Enable)" : "Account Active (Click to Disable)"}
                      >
                        <Power size={18} />
                      </button>
                       <button 
                        onClick={() => handleEditClick(user)}
                        className="p-2 text-slate-400 hover:bg-purple-50 hover:text-purple-600 rounded-lg transition"
                        title="Edit User"
                      >
                        <Edit2 size={18} />
                      </button>
                      {currentUser?.isSuperAdmin && (
                       <button 
                        onClick={() => handleDelete(user._id)}
                        className={`p-2 rounded-lg transition ${user._id === currentUser?.id ? 'text-slate-200 cursor-not-allowed' : 'text-slate-400 hover:bg-rose-50 hover:text-rose-600'}`}
                        title={user._id === currentUser?.id ? "Cannot delete yourself" : "Delete User"}
                        disabled={user._id === currentUser?.id}
                      >
                        <Trash2 size={18} />
                      </button>
                      )}
                    </td>
  
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="py-20 text-center text-slate-400 text-sm italic">
                    No users found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </div>

      {/* CREATE / EDIT USER MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-slate-800">
                {modalMode === 'create' ? <UserPlus size={20} className="text-purple-600" /> : <Edit2 size={20} className="text-purple-600" />}
                <h3 className="font-bold text-lg">{modalMode === 'create' ? 'Provision New User' : 'Edit User Profile'}</h3>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:bg-slate-100 hover:text-slate-600 p-1 rounded-md transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 overflow-y-auto">
              
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
                  {error}
                </div>
              )}
              {success && (
                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-600 text-sm rounded-lg">
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    placeholder="E.g., Officer John Doe"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    placeholder="john.doe@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Contact Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Platform Role</label>
                    <select
                        name="role"
                        value={formData.role}
                        onChange={handleInputChange}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-white"
                        required
                    >
                        <option value="user">User</option>
                        <option value="family">Family</option>
                        <option value="police">Police</option>
                        <option value="admin">Admin</option>
                    </select>
                    </div>

                    <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">
                        {modalMode === 'edit' ? 'New Password' : 'Password'}
                    </label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleInputChange}
                        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                        placeholder={modalMode === 'edit' ? "Leave blank to keep" : "Create password"}
                        required={modalMode === 'create'}
                        minLength={6}
                    />
                    </div>
                </div>

                {(formData.role === 'police' || formData.role === 'admin') && modalMode === 'create' && (
                    <div className="pt-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5">
                        Biometric Security
                    </label>
                    <p className="text-[11px] text-slate-500 mb-2 leading-relaxed flex items-center gap-2">
                        <ShieldPlus className="w-4 h-4 text-purple-600"/> High-privilege accounts require a fingerprint scan during creation. A prompt will appear when you submit this form.
                    </p>
                    </div>
                )}

                <div className="pt-4 mt-6 border-t border-slate-100 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                    disabled={isSubmitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm font-medium bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition shadow-sm disabled:opacity-70 flex items-center gap-2"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Saving..." : modalMode === 'create' ? "Provision Account" : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      </AdminLayout>
  );
}