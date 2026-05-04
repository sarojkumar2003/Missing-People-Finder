const User = require("../models/User");
const jwt = require("jsonwebtoken");
const ROLES = require("../config/roles");
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} = require("@simplewebauthn/server");
const logController = require("./logController"); // for logging

const RP_NAME = "People Finder Admin Panel";
const RP_ID = "localhost";
const EXPECTED_ORIGIN = ["http://localhost:5173", "http://localhost:5174", "http://localhost:3000", "http://localhost:5000"];


// ======================================
// Generate JWT Token
// ======================================
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      isSuperAdmin: user.isSuperAdmin
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "60m"
    }
  );
};



// ======================================
// @desc    Register User
// @route   POST /api/auth/register
// ======================================
exports.register = async (req, res, next) => {

  try {

    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password"
      });
    }

    // Name length validation (min 5 characters)
    if (name.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Name must be at least 5 characters long"
      });
    }

    // Alphanumeric + spaces validation (Requires at least one letter)
    const nameRegex = /^(?=.*[a-zA-Z])[a-zA-Z0-9 ]+$/;
    if (!nameRegex.test(name)) {
      return res.status(400).json({
        success: false,
        message: "Name must contain at least one letter and no special characters"
      });
    }

    // Password complexity validation (Min 8 chars, 1 letter, 1 number)
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long and contain both letters and numbers"
      });
    }

    // Email format validation
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address"
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists"
      });
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      role: ROLES.USER
    });

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    next(error);
  }

};



// ======================================
// @desc    Login User
// @route   POST /api/auth/login
// ======================================
exports.login = async (req, res, next) => {

  try {

    const { email, password, requiredRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required"
      });
    }

    const user = await User.findOne({ email })
      .select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // Role Validation
    if (requiredRole && user.role !== requiredRole) {
      return res.status(403).json({
        success: false,
        message: `Incorrect role selected. This account is registered as ${user.role.toUpperCase()}. Please choose the correct login type.`
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Account disabled. Please contact an administrator."
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }



    // ======================================
    // POLICE AND ADMIN LOGIN (FINGERPRINT REQUIRED)
    // ======================================
    if (user.role === ROLES.POLICE || user.role === ROLES.ADMIN) {

      if (user.loginBlockedUntil && user.loginBlockedUntil > Date.now()) {
        return res.status(403).json({
          success: false,
          message: "Login blocked for 1 minute"
        });
      }

      if (!user.webAuthnCredentials || user.webAuthnCredentials.length === 0) {
        return res.status(200).json({
          success: true,
          registrationRequired: true,
          userId: user._id,
          message: "No biometric credentials registered for this account. Please set it up now."
        });
      }

      const options = await generateAuthenticationOptions({
        rpID: RP_ID,
        allowCredentials: user.webAuthnCredentials.map((cred) => ({
          id: cred.credentialID,
          type: 'public-key',
          transports: cred.transports || [],
        })),
        userVerification: "preferred",
      });

      user.currentChallenge = options.challenge;
      user.fingerprintStartTime = Date.now();
      await user.save();

      return res.status(200).json({
        success: true,
        fingerprintRequired: true,
        userId: user._id,
        options,
        message: "Biometric verification required"
      });

    }



    // ======================================
    // NORMAL LOGIN
    // ======================================
    const token = generateToken(user);

    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isSuperAdmin: user.isSuperAdmin
      }
    });

  } catch (error) {
    next(error);
  }

};



// ======================================
// @desc    WebAuthn Biometric Verification (Login step 2)
// @route   POST /api/auth/verify-authentication
// ======================================
exports.verifyAuthentication = async (req, res, next) => {

  try {

    const { userId, credentialData } = req.body;

    const user = await User.findById(userId).select("+currentChallenge");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // check timeout
    if (
      !user.fingerprintStartTime ||
      Date.now() - user.fingerprintStartTime > 60000
    ) {
      if (!user.loginBlockedUntil || user.loginBlockedUntil <= Date.now()) {
          user.loginBlockedUntil = Date.now() + 60000;
          await user.save();
      }

      return res.status(403).json({
        success: false,
        timeLeft: Math.ceil((user.loginBlockedUntil - Date.now()) / 1000),
        message: "Authentication timeout. Login blocked."
      });
    }

    const expectedChallenge = user.currentChallenge;

    let dbAuthenticator;
    for (const cred of user.webAuthnCredentials) {
        if (cred.credentialID === credentialData.id) {
            dbAuthenticator = cred;
            break;
        }
    }

    if (!dbAuthenticator) {
        return res.status(400).json({ success: false, message: "Authenticator not registered with this user" });
    }

    let verification;
    try {
        verification = await verifyAuthenticationResponse({
            response: credentialData,
            expectedChallenge,
            expectedOrigin: EXPECTED_ORIGIN,
            expectedRPID: RP_ID,
            credential: {
                id: dbAuthenticator.credentialID,
                publicKey: dbAuthenticator.credentialPublicKey,
                counter: dbAuthenticator.counter,
                transports: dbAuthenticator.transports || [],
            },
        });
    } catch (error) {
        console.error("SimpleWebAuthn Verification Error:", error);
        return res.status(400).json({ success: false, message: error.message });
    }

    const { verified, authenticationInfo } = verification;

    if (verified && authenticationInfo) {
        // Update counter - handle different library versions defensively
        const newCounter = (authenticationInfo.credential && authenticationInfo.credential.counter !== undefined)
            ? authenticationInfo.credential.counter 
            : (authenticationInfo.newCounter !== undefined ? authenticationInfo.newCounter : dbAuthenticator.counter);
            
        dbAuthenticator.counter = newCounter;
        user.currentChallenge = null;
        user.loginBlockedUntil = null;
        await user.save();

        const token = generateToken(user);

        // System Log
        await logController.createLog("Login Success", "Biometric verification successful", user._id);

        res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isSuperAdmin: user.isSuperAdmin
            },
            message: "Biometric verification successful"
        });
    } else {
        await logController.createLog("Login Failure", "Biometric verification failed", user._id);
        return res.status(401).json({ success: false, message: "Biometric verification failed" });
    }

  } catch (error) {
    console.error("Biometric Authentication Error:", error);
    return res.status(500).json({ 
        success: false, 
        message: error.message || "Internal server error during biometric authentication",
        error: error.toString()
    });
  }

};

// ======================================
// @desc    WebAuthn Generate Registration Options
// @route   POST /api/auth/generate-registration-options
// ======================================
exports.generateRegOptions = async (req, res, next) => {
    try {
        const { userId } = req.body;
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const options = await generateRegistrationOptions({
            rpName: RP_NAME,
            rpID: RP_ID,
            userID: new Uint8Array(Buffer.from(user._id.toString())),
            userName: user.email,
            userDisplayName: user.name,
            attestationType: "none",
            excludeCredentials: user.webAuthnCredentials.map((cred) => ({
                id: cred.credentialID,
                type: 'public-key',
                transports: cred.transports || [],
            })),
            authenticatorSelection: {
                userVerification: "preferred",
            },
        });

        user.currentChallenge = options.challenge;
        await user.save();

        res.status(200).json({ success: true, options });
    } catch (error) {
        next(error);
    }
};

// ======================================
// @desc    WebAuthn Verify Registration Response
// @route   POST /api/auth/verify-registration
// ======================================
exports.verifyRegResponse = async (req, res, next) => {
    try {
        const { userId, credentialData } = req.body;
        const user = await User.findById(userId).select("+currentChallenge");
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const expectedChallenge = user.currentChallenge;

        let verification;
        try {
            verification = await verifyRegistrationResponse({
                response: credentialData,
                expectedChallenge,
                expectedOrigin: EXPECTED_ORIGIN,
                expectedRPID: RP_ID,
            });
        } catch (error) {
            console.error(error);
            return res.status(400).json({ success: false, message: error.message });
        }

        const { verified, registrationInfo } = verification;

        if (verified && registrationInfo) {
            const { credential } = registrationInfo;

            // Save the new credential - be defensive about structure
            user.webAuthnCredentials.push({
                credentialID: credential.id,
                credentialPublicKey: Buffer.from(credential.publicKey),
                counter: (credential.counter !== undefined ? credential.counter : 0),
                transports: (credentialData.response && credentialData.response.transports) || credential.transports || [],
            });

            user.currentChallenge = null;
            await user.save();

            res.status(200).json({ success: true, message: "Biometric registration successful" });
        } else {
            res.status(400).json({ success: false, message: "Biometric registration failed" });
        }
    } catch (error) {
        next(error);
    }
};



// ======================================
// @desc    Get Current Logged User
// @route   GET /api/auth/me
// ======================================
exports.getMe = async (req, res, next) => {

  try {

    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {
    next(error);
  }

};