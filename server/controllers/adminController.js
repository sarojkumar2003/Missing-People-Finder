// controllers/adminController.js

const User = require("../models/User");
const Case = require("../models/Case");
const ROLES = require("../config/roles");
const logController = require("./logController");
const crypto = require("crypto");


// ======================================
// @desc    Get all users
// @route   GET /api/admin/users
// @access  Admin
// ======================================
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find()
      .select("-password -policeSecretCode");

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Create Police Profile
// @route   POST /api/admin/create-police
// @access  Admin
// ======================================
exports.createPolice = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    // Name length validation (min 5 characters)
    if (name.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 5 characters long"
      });
    }

    // Alphanumeric + spaces validation
    const nameRegex = /^[a-zA-Z0-9 ]+$/;
    if (!nameRegex.test(name)) {
      return res.status(400).json({
        success: false,
        message: "Name can only contain letters, numbers, and spaces"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Generate Police Badge ID
    const adminId = "POL-" + crypto.randomBytes(4).toString("hex").toUpperCase();

    const police = await User.create({
      name,
      email,
      password,
      phone,
      role: ROLES.POLICE,
      adminId,
    });

    await logController.createLog("Police Profile Created", `Police officer ${name} created`, req.user.id, police._id);

    res.status(201).json({
      success: true,
      message: "Police profile created successfully",
      data: {
        id: police._id,
        name: police.name,
        email: police.email,
        role: police.role,
        adminId: police.adminId,
      },
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Create User (Generic)
// @route   POST /api/admin/users
// @access  Admin
// ======================================
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, organization, address, bio } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing (name, email, password, role)",
      });
    }

    // Name length validation (min 5 characters)
    if (name.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 5 characters long"
      });
    }

    // Alphanumeric + spaces validation
    const nameRegex = /^[a-zA-Z0-9 ]+$/;
    if (!nameRegex.test(name)) {
      return res.status(400).json({
        success: false,
        message: "Name can only contain letters, numbers, and spaces"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    // Role-specific validation
    let generatedAdminId = null;
    if (role === ROLES.POLICE || role === ROLES.ADMIN) {
        generatedAdminId = (role === ROLES.ADMIN ? "ADM-" : "POL-") + crypto.randomBytes(4).toString("hex").toUpperCase();
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role,
      adminId: generatedAdminId,
      organization,
      address,
      bio
    });

    await logController.createLog("User Created", `${role} account ${name} created`, req.user.id, user._id);

    res.status(201).json({
      success: true,
      message: `${role} account created successfully. Set up biometrics on first login.`,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        adminId: user.adminId,
      },
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Update User
// @route   PUT /api/admin/users/:id
// @access  Admin
// ======================================
exports.updateUser = async (req, res, next) => {
    try {
        const { name, email, phone, role, organization, address, bio, isVerified, isActive } = req.body;
        
        const user = await User.findById(req.params.id);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        // Check if email is being changed and if it already exists
        if (email && email !== user.email) {
            const existingEmail = await User.findOne({ email });
            if (existingEmail) {
                return res.status(400).json({
                    success: false,
                    message: "Email already in use",
                });
            }
            user.email = email;
        }

        if (name) user.name = name;
        if (phone) user.phone = phone;
        if (organization !== undefined) user.organization = organization;
        if (address !== undefined) user.address = address;
        if (bio !== undefined) user.bio = bio;
        if (isVerified !== undefined) user.isVerified = isVerified;
        if (isActive !== undefined) user.isActive = isActive;
        
        // Handle Role changes
        if (role && role !== user.role) { // only process if role is actually changing
            if ((role === ROLES.POLICE || role === ROLES.ADMIN) && !user.adminId) {
                user.adminId = (role === ROLES.ADMIN ? "ADM-" : "POL-") + crypto.randomBytes(4).toString("hex").toUpperCase();
            } else if (role !== ROLES.POLICE && role !== ROLES.ADMIN) {
                user.adminId = null;
            }
            user.role = role;
        }

        await user.save();
        
        await logController.createLog("User Updated", `Updated details for ${user.email}`, req.user.id, user._id);

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            }
        });

    } catch (error) {
        next(error);
    }
};

// ======================================
// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Admin
// ======================================
exports.deleteUser = async (req, res, next) => {
  try {
    if (!req.user.isSuperAdmin) {
       return res.status(403).json({
         success: false,
         message: "Only the Super Admin can delete user accounts."
       });
    }

    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await user.deleteOne();
    
    await logController.createLog("User Deleted", `Deleted user account ${user.email}`, req.user.id);

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Get all cases
// @route   GET /api/admin/cases
// @access  Admin
// ======================================
exports.getAllCases = async (req, res, next) => {
  try {
    const cases = await Case.find()
      .populate("createdBy", "name email role")
      .populate("assignedPolice", "name email");

    res.status(200).json({
      success: true,
      count: cases.length,
      data: cases,
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Update case status
// @route   PUT /api/admin/cases/:id/status
// @access  Admin
// ======================================
exports.updateCaseStatus = async (req, res, next) => {
  try {
    const { verificationStatus } = req.body;

    if (!verificationStatus) {
      return res.status(400).json({
        success: false,
        message: "verificationStatus required",
      });
    }

    const updatedCase = await Case.findByIdAndUpdate(
      req.params.id,
      { verificationStatus },
      { new: true, runValidators: true }
    );

    if (!updatedCase) {
      return res.status(404).json({
        success: false,
        message: "Case not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Case status updated",
      data: updatedCase,
    });
  } catch (error) {
    next(error);
  }
};



// ======================================
// @desc    Delete case
// @route   DELETE /api/admin/cases/:id
// @access  Admin
// ======================================
exports.deleteCase = async (req, res, next) => {
  try {
    if (!req.user.isSuperAdmin) {
       return res.status(403).json({
         success: false,
         message: "Only the Super Admin can delete case records."
       });
    }

    const caseData = await Case.findById(req.params.id);

    if (!caseData) {
      return res.status(404).json({
        success: false,
        message: "Case not found",
      });
    }

    await caseData.deleteOne();

    res.status(200).json({
      success: true,
      message: "Case deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};  