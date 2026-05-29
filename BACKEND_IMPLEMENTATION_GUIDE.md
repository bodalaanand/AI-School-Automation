/**
 * BACKEND IMPLEMENTATION GUIDE
 * For invalidating all sessions when password changes
 * 
 * This is a Node.js/Express example, but the principles apply to any backend
 */

// ============================================================
// 1. DATABASE SCHEMA - Add Session Management
// ============================================================

// Add these fields to your User model:
// - passwordChangedAt: Timestamp when password was last changed
// - activeSessions: Array of session tokens that are currently valid

// MongoDB/Mongoose example:
const UserSchema = {
  userId: String,
  password: String,
  // NEW FIELDS:
  passwordChangedAt: Date, // When password was last changed
  activeSessions: [{ // Array to track valid sessions
    token: String,
    refreshToken: String,
    createdAt: Date,
    expiresAt: Date,
    deviceInfo: String // Optional: track device/browser
  }],
  // ... other fields
};

// ============================================================
// 2. PASSWORD CHANGE ENDPOINT - INVALIDATE OLD SESSIONS
// ============================================================

// Backend (Node.js/Express example):

app.post("/authentication/updatePassword", async (req, res) => {
  try {
    const { userId, oldPassword, newPassword } = req.body;

    // Validate old password
    const user = await User.findById(userId);
    const isOldPasswordValid = await bcrypt.compare(oldPassword, user.password);
    
    if (!isOldPasswordValid) {
      return res.status(401).json({ message: "Old password is incorrect" });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // UPDATE PASSWORD AND CLEAR ALL SESSIONS
    await User.updateOne(
      { _id: userId },
      {
        $set: {
          password: hashedPassword,
          passwordChangedAt: new Date(), // Mark when password was changed
          activeSessions: [] // CLEAR ALL SESSIONS - Force re-login everywhere
        }
      }
    );

    // Optional: Send notification email about password change
    // await sendSecurityAlert(user.email, "Password changed");

    return res.status(200).json({
      message: "Password updated successfully. All active sessions have been invalidated.",
      data: { success: true }
    });

  } catch (err) {
    return res.status(500).json({ message: "Error updating password" });
  }
});

// ============================================================
// 3. TOKEN VALIDATION MIDDLEWARE - CHECK SESSION STATUS
// ============================================================

// Modify your JWT verification middleware to check if session is still valid:

const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // ✅ NEW: Check if session still exists in activeSessions
    const user = await User.findById(decoded.userId);
    
    const sessionExists = user.activeSessions.some(
      (session) => session.token === token && session.expiresAt > new Date()
    );

    if (!sessionExists) {
      return res.status(401).json({
        message: "Session invalidated. Please login again. Your password may have been changed.",
        reason: "PASSWORD_CHANGED"
      });
    }

    req.user = decoded;
    next();

  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

// ============================================================
// 4. LOGIN ENDPOINT - CREATE NEW SESSION
// ============================================================

app.post("/authentication/login", async (req, res) => {
  try {
    const { identifier, password } = req.body;

    const user = await User.findOne({ 
      $or: [{ email: identifier }, { phoneNumber: identifier }, { userId: identifier }]
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate new tokens
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    const refreshToken = jwt.sign(
      { userId: user._id },
      process.env.REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // Store new session
    const newSession = {
      token,
      refreshToken,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      deviceInfo: req.headers["user-agent"] // Optional
    };

    await User.updateOne(
      { _id: user._id },
      { $push: { activeSessions: newSession } }
    );

    return res.status(200).json({
      message: "Login successful",
      data: {
        token,
        refreshToken,
        userId: user._id,
        role: user.role
      }
    });

  } catch (err) {
    return res.status(500).json({ message: "Login failed" });
  }
});

// ============================================================
// 5. LOGOUT ENDPOINT - REMOVE SESSION
// ============================================================

app.post("/authentication/logout", async (req, res) => {
  try {
    const { userId } = req.body;
    const token = req.headers.authorization?.split(" ")[1];

    // Remove specific session
    await User.updateOne(
      { _id: userId },
      { $pull: { activeSessions: { token } } }
    );

    return res.status(200).json({ message: "Logged out successfully" });

  } catch (err) {
    return res.status(500).json({ message: "Logout failed" });
  }
});

// ============================================================
// 6. LOGOUT ALL SESSIONS ENDPOINT
// ============================================================

app.post("/authentication/logoutAll", async (req, res) => {
  try {
    const { userId } = req.body;

    // Clear all active sessions
    await User.updateOne(
      { _id: userId },
      { $set: { activeSessions: [] } }
    );

    return res.status(200).json({
      message: "All sessions have been terminated"
    });

  } catch (err) {
    return res.status(500).json({ message: "Error terminating sessions" });
  }
});

// ============================================================
// 7. REFRESH TOKEN ENDPOINT - VALIDATE SESSION
// ============================================================

app.post("/authentication/refreshToken", async (req, res) => {
  try {
    const { userId, refreshToken } = req.body;

    const user = await User.findById(userId);
    
    // Check if refresh token is in active sessions
    const session = user.activeSessions.find(
      (s) => s.refreshToken === refreshToken && s.expiresAt > new Date()
    );

    if (!session) {
      return res.status(401).json({
        message: "Refresh token expired or invalid. Please login again.",
        reason: "SESSION_EXPIRED"
      });
    }

    // Generate new token
    const newToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    // Update session with new token
    await User.updateOne(
      { _id: userId, "activeSessions.refreshToken": refreshToken },
      {
        $set: {
          "activeSessions.$.token": newToken,
          "activeSessions.$.expiresAt": new Date(Date.now() + 24 * 60 * 60 * 1000)
        }
      }
    );

    return res.status(200).json({
      message: "Token refreshed",
      data: { token: newToken, refreshToken }
    });

  } catch (err) {
    return res.status(500).json({ message: "Token refresh failed" });
  }
});

// ============================================================
// KEY BENEFITS OF THIS APPROACH:
// ============================================================

/**
 * ✅ Multi-device logout: When password changes, ALL sessions are cleared
 * ✅ Session tracking: Know how many devices are logged in
 * ✅ Security: Old tokens become invalid immediately
 * ✅ Force re-auth: Users must login with new password on all devices
 * ✅ Scalable: Can extend to track device info and selective logout
 * ✅ Audit trail: passwordChangedAt shows when security event occurred
 * ✅ Optional: Can notify user of suspicious logins via email
 */
