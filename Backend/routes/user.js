const express = require("express");
const router = express.Router();
const multer = require("multer");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const {
  login,
  signup,
  sendOtp,
  changePassword,
  updateContactNumber,
  getUserDetails,
  getAllUsers,
  updateProgress,
  updateUserPlan,
  updateAndSaveSecurityPin,
  getTempUsers,
  saveTempRegistration,
  googleAuth,
  updateProfile,
  impersonateUser ,
  getAllPaymentsWithUsers
} = require("../controllers/Auth");

const { auth } = require("../middlewares/auth");

const {
  resetPassword,
  resetPasswordToken,
} = require("../controllers/ResetPassword");

//Auth
router.post("/login", login);
router.post("/signup", signup);
router.post("/send-otp", sendOtp);
router.post("/changepassword", auth, changePassword);
router.post("/reset-password-token-link", resetPasswordToken);
router.post("/reset-password", resetPassword);
router.post("/update-user-profile", auth, updateContactNumber);
router.get("/fetch-user-details", auth, getUserDetails);
router.get("/fetch-all-users-details", getAllUsers);
router.post("/save-update/securitypin", auth, updateAndSaveSecurityPin);
router.post('/profile/update' ,auth, updateProfile)
// update route
router.post("/update-progress", auth, updateProgress);

//update user plan
router.put("/update-plan", auth, updateUserPlan);

// route to fetch temp user from db
router.get("/fetch/temp-users", getTempUsers);
router.post("/save-temp-user", saveTempRegistration);

router.post("/google", googleAuth);

router.post("/impersonate", auth, impersonateUser);

router.get('/superadmin/all-payments' ,getAllPaymentsWithUsers);

module.exports = router;
