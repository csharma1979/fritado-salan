const User = require("../models/User");
const Otp = require("../models/OTP");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const otpGenerator = require("otp-generator");
const crypto = require("crypto");
const emailContent = require("../mail/emailContent");
const mailSender = require("../utils/mailSender");
const emailTemplate = require("../mail/templates/emailTemplate");
const BillingsPlan = require("../models/BillingsPlans/BillingPlan");
const PaymentModel = require("../models/BillingsPlans/PaymentModel");
const TempRegistration = require("../models/TempRegistration");
const { generateInitialsAvatar } = require("../utils/ImagePathUtils");

async function generateUniqueUserId() {
  let userId;
  let userExists;
  do {
    userId = crypto.randomInt(100000, 1000000).toString();
    userExists = await User.findOne({ userId });
  } while (userExists);
  return userId;
}

async function sendWelcomeEmail(user) {
  const { firstname, lastname, email, userId } = user;
  const welcomeEmail = emailContent.welcomeEmail;
  const emailBodyContent = welcomeEmail.body(firstname, lastname, userId);
  const emailBody = emailTemplate(welcomeEmail.title, emailBodyContent);

  try {
    await mailSender(email, welcomeEmail.title, emailBody);
  } catch (error) {
    console.error("Failed to send welcome email:", error.message);
  }
}

// Send OTP For Email Verification (signuP time)
exports.sendOtp = async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      contactNumber,
      countryCode,
      ip,
      region,
      city,
    } = req.body;

    const checkUserPresent = await User.findOne({ email });

    if (checkUserPresent) {
      return res.status(401).json({
        success: false,
        message:
          "This email id is already in use. Please create a new account or retrieve your password.",
      });
    }

    let tempUser = await TempRegistration.findOne({ email });
    if (!tempUser) {
      tempUser = await TempRegistration.create({
        firstname,
        lastname,
        email,
        contactNumber,
        countryCode,
        ip,
        region,
        city,
      });
    }

    let otp = otpGenerator.generate(6, {
      upperCaseAlphabets: false,
      lowerCaseAlphabets: false,
      specialChars: false,
    });

    //check for unique otp in db
    const result = await Otp.findOne({ otp: otp });

    while (result) {
      otp = otpGenerator.generate(6, {
        upperCaseAlphabets: false,
      });
      result = await Otp.findOne({ otp: otp });
    }
    let otpEntry = await Otp.findOne({ email });
    if (otpEntry) {
      // Update the existing OTP entry
      otpEntry.otp = otp;
      await otpEntry.save();
    } else {
      // Create a new OTP entry
      const otpPayload = { email, otp };
      otpEntry = await Otp.create(otpPayload);
    }
    // console.log("OTP Body", otpEntry);

    const template = emailContent.sendOtp;
    await mailSender(
      email,
      template.title,
      emailTemplate(template.title, template.body(otp))
    );

    return res.status(200).json({
      success: true,
      message: `OTP Sent Successfully`,
      otp,
    });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ success: false, error: error.message });
  }
};

//SignUp controller for registering users
exports.signup = async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      password,
      confirmPassword,
      contactNumber,
      otp,
      countryCode,
      ip,
      region,
      city,
    } = req.body;

    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#^])[A-Za-z\d@$!%*?&#^]{8,}$/;

    if (
      !firstname ||
      !lastname ||
      !email ||
      !password ||
      !confirmPassword ||
      !contactNumber
    ) {
      return res.status(403).send({
        success: false,
        message: "All Fields are required",
      });
    }

    if (!passwordRegex.test(password)) {
      return res.status(401).json({
        success: false,
        message:
          "Password should be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one numeric digit, and one special character.",
      });
    }
    // Check if password and confirm password match
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message:
          "Passwords do not match. Please re-enter the same password in both fields and try again.",
      });
    }

    //check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          "A user with this email address already exists. Please log in or reset your password.",
      });
    }
    //Find the most recent OTP for the email
    const response = await Otp.find({ email }).sort({ createdAt: -1 }).limit(1);
    // console.log("opt res", response);
    if (response.length === 0) {
      // OTP not found for the email
      return res.status(400).json({
        success: false,
        message: "The OTP is not valid",
      });
    } else if (otp !== response[0].otp) {
      // Invalid OTP
      return res.status(400).json({
        success: false,
        message: "Invalid OTP",
      });
    }
    // generating profile picture of user
    const profilePicture = generateInitialsAvatar(firstname, lastname);

    //hash the password
    const hashedPassword = await bcrypt.hash(password, 10);
    const uniqueUserId = await generateUniqueUserId();
    const defaultRole = "user";

    //Create the user
    const newUser = await User.create({
      userId: uniqueUserId,
      firstname,
      lastname,
      email,
      password: hashedPassword,
      profilePicture,
      role: defaultRole,
      contactNumber,
      countryCode,
      ip,
      region,
      city,
      termsAccepted: true,
    });
    // Generate JWT token
    const payload = {
      email: newUser.email,
      id: newUser._id,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "8hr",
    });
    newUser.token = token;
    await newUser.save();
    // Set HTTP-only cookie for token
    const options = {
      expires: new Date(Date.now() + 8 * 60 * 60 * 1000),
      httpOnly: true,
      sameSite: "Strict",
    };
    res.cookie("token", token, options);
    const welcomeEmail = emailContent.welcomeEmail;
    const emailBodyContent = welcomeEmail.body(
      firstname,
      lastname,
      uniqueUserId
    );
    const emailBody = emailTemplate(welcomeEmail.title, emailBodyContent);
    try {
      await mailSender(email, welcomeEmail.title, emailBody);
      //console.log("Welcome email sent successfully to:", email);
    } catch (emailError) {
      console.log("Failed to send welcome email:", emailError.message);
    }

    return res.status(200).json({
      success: true,
      newUser,
      redirectTo: "/business-info",
      message: "User registered successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "User cannot be registered. Please try again.",
    });
  }
};

// Login controller for authenticating users
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required , please fill all details",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: `This user is not registered with us. Please create an account and try again.`,
      });
    }

    //generate JWT token and comapre password
    if (await bcrypt.compare(password, user.password)) {
      const billingPlan = await BillingsPlan.findOne({ user: user._id });
      const currentDate = new Date();

      // If the user's payment has expired, update only their status to "Inactive" but allow login
      if (billingPlan && new Date(billingPlan.paymentDueDate) < currentDate) {
        user.accountStatus = "Inactive";
      } else {
        user.accountStatus = "Active";
      }

      await user.save();

      const payload = {
        email: user.email,
        id: user._id,
      };
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: "8hr",
      });

      user.token = token;
      //user.password = undefined
      let redirectTo = user.lastVisited || "/dashboard";
      if (user.role === "superAdmin") {
        redirectTo = "/admin-dashboard";
      } else if (!user.hasLoggedInBefore) {
        redirectTo = user.lastVisited;
        user.hasLoggedInBefore = true;
      }

      user.modal_shown = false;
      await user.save();

      // Set HTTP-only cookie for token and return success response
      const options = {
        expires: new Date(Date.now() + 8 * 60 * 60 * 1000),
        httpOnly: true,
        sameSite: "Strict",
        secure: true,
        // domain: ".fritado.com",
      };

      res.cookie("token", token, options);
      return res.status(200).json({
        success: true,
        token,
        user,
        id: user._id,
        role: user.role,
        message: `User login successfully.`,
        redirectTo,
      });
    } else {
      //incorrect passowrd
      return res.status(401).json({
        success: false,
        message: `Invalid username or password. Please enter valid credentials or contact support for assistance with account recovery.`,
      });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: `Login Failure Please Try Again`,
    });
  }
};

//changePassword
exports.changePassword = async (req, res) => {
  try {
    // Get user data from req.user
    const userDetails = await User.findById(req.user.id);
    // Check if user is found
    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Destructure currentPassword, newPassword, and confirmPassword from req.body
    const { currentPassword, newPassword, confirmPassword } = req.body;

    // Validate old password (currentPassword)
    const isPasswordMatch = await bcrypt.compare(
      currentPassword,
      userDetails.password
    );

    // If current password does not match, return a 401 (Unauthorized) error
    if (!isPasswordMatch) {
      return res
        .status(401)
        .json({ success: false, message: "The current password is incorrect" });
    }

    // Check if newPassword and confirmPassword match
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match",
      });
    }

    // Update password after validation
    const encryptedPassword = await bcrypt.hash(newPassword, 10);
    const updatedUserDetails = await User.findByIdAndUpdate(
      req.user.id,
      { password: encryptedPassword },
      { new: true }
    );

    return res
      .status(200)
      .json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error occurred while updating password",
      error: error.message,
    });
  }
};

// Update Security Pin
exports.updateAndSaveSecurityPin = async (req, res) => {
  try {
    // Get user data from req.user
    const userDetails = await User.findById(req.user.id);
    // Check if user is found
    if (!userDetails) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Destructure the newPin from req.body
    const { newPin } = req.body;

    // Validate the newPin
    if (typeof newPin !== "number" || newPin < 1000 || newPin > 9999) {
      return res.status(400).json({
        success: false,
        message: "The new PIN must be a 4-digit number",
      });
    }

    // Update securityPin
    const updatedUserDetails = await User.findByIdAndUpdate(
      req.user.id,
      { securityPin: newPin },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: "Security PIN updated successfully",
      user: updatedUserDetails,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error occurred while updating security PIN",
      error: error.message,
    });
  }
};

exports.updateContactNumber = async (req, res) => {
  try {
    const { contactNumber } = req.body;
    const userId = req.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update user's contact number
    user.contactNumber = contactNumber;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Contact number updated successfully",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Internal server error while updating contact number" });
  }
};

//use this (getUserDetails) to get the progress update of page
exports.getUserDetails = async (req, res) => {
  try {
    const userId = req.user.id;

    // Validate user ID
    if (!userId) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.findById(userId);

    // Check if user exists
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      user,
      message: "User details fetched successfully",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Internal server error while fetching user details" });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.aggregate([
      {
        $lookup: {
          from: "billingplans", // Collection name for BillingPlans
          localField: "_id",
          foreignField: "user",
          as: "billingAndPlans",
        },
      },
      {
        $lookup: {
          from: "projects", // name of the Projects collection
          localField: "_id",
          foreignField: "user",
          as: "projects",
        },
      },
    ]);

    if (!users || users.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No users found",
      });
    }
    return res.status(200).json({
      success: true,
      users,
      message: "Users retrieved successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Cannot fetch users. Please try again.",
    });
  }
};

// progress update before reach to dashboard
exports.updateProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    const { lastVisited, stepsCompleted } = req.body;

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    let updatedLastVisited = lastVisited;

    // If user visits `/portal-walk-through`, update lastVisited to `/dashboard`
    if (lastVisited === "/portal-walk-through" && stepsCompleted === true) {
      updatedLastVisited = "/dashboard";
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          lastVisited: updatedLastVisited,
          stepsCompleted: stepsCompleted,
        },
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(500).json({
        success: false,
        message: "Failed to update progress.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Progress updated.",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error updating progress:", error);
    return res
      .status(500)
      .json({ success: false, message: "Error updating progress." });
  }
};

//update the packageNAME IN USER DB as well as BillingPland DB --> check and delete if no use
exports.updateUserPlan = async (req, res) => {
  try {
    const userId = req.user.id;
    const { packageName } = req.body;
    const user = await User.findById(userId);
    const billingPlans = await BillingsPlan.findById({ user: userId });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found please signup first",
      });
    }
    if (!billingPlans) {
      return res.status(404).json({
        success: false,
        message: "Billing details not found for this user",
      });
    }
    user.Plan = packageName;
    billingPlans.packageName = packageName;
    await user.save();
    return res.status(200).json({
      success: true,
      message: "Plan updated successfully",
      user,
      billingPlans,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      error: error.message,
      message: "Failed to update user plan",
    });
  }
};

exports.googleAuth = async (req, res) => {
  try {
    const { email, firstname, lastname, countryCode, ip, region, city } =
      req.body;

    let user = await User.findOne({ email });

    if (!user) {
      const uniqueUserId = await generateUniqueUserId();

      //generating user's profile picture
      const profilePicture = generateInitialsAvatar(firstname, lastname);

      user = await User.create({
        userId: uniqueUserId,
        firstname,
        lastname,
        email,
        password: null,
        profilePicture,
        role: "user",
        termsAccepted: true,
        contactNumber: null,
        countryCode,
        ip,
        region,
        city,
        lastVisited: `/business-info`,
      });

      await sendWelcomeEmail(user);
    }
    // Determine the redirect URL based on lastVisited
    const redirectUrl =
      user.lastVisited || `${process.env.FRONTEND_URL}/business-info`;

    const token = jwt.sign(
      { id: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    user.token = token;
    await user.save();

    return res.json({
      token,
      redirectTo: redirectUrl,
      user,
      id: user._id,
      role: user.role,
    });
  } catch (error) {
    console.error("Google Auth Error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

//update user's profile picture
exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      firstname,
      lastname,
      contactNumber,
      profilePicture,
      country,
      region,
      city,
    } = req.body;

    const updateData = {};
    if (firstname) updateData.firstname = firstname;
    if (lastname) updateData.lastname = lastname;
    if (contactNumber) updateData.contactNumber = contactNumber;
    if (profilePicture) updateData.profilePicture = profilePicture;
    if (country) updateData.countryCode = country;
    if (region) updateData.region = region;
    if (city) updateData.city = city;

    const user = await User.findByIdAndUpdate(userId, updateData, {
      new: true,
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated",
      user,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/********************** Fetch temp user data from tempRegistration db *************************/
exports.saveTempRegistration = async (req, res) => {
  try {
    const { email, firstname, lastname, contactNumber } = req.body;

    // Validate email before saving
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res
        .status(400)
        .json({ success: false, message: "Valid email required" });
    }

    // Upsert to prevent duplicate partial entries
    const tempUser = await TempRegistration.findOneAndUpdate(
      { email },
      { $set: { firstname, lastname, contactNumber } },
      { upsert: true, new: true }
    );

    return res
      .status(200)
      .json({ success: true, message: "Temp data saved", data: tempUser });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.getTempUsers = async (req, res) => {
  try {
    const tempUsers = await TempRegistration.find();

    return res.status(200).json({
      success: true,
      message: "Temp user fetch from db successfully",
      tempUsers,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Error while fetching temp user from DB",
    });
  }
};

exports.getAllPaymentsWithUsers = async (req, res) => {
  try {
    const payments = await PaymentModel.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
          planName: { $ne: "Free Forever" },
        },
      },
      { $sort: { paymentDate: -1 } },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      // Optional: Keep users even if userInfo is empty
      {
        $project: {
          _id: 1,
          order_id: 1,
          payment_id: 1,
          paymentAmount: 1,
          paymentDate: 1,
          paymentDueDate: 1,
          planName: 1,
          paymentStatus: 1,
          couponCode: 1,
          net_amount: 1,
          paypal_fee: 1,
          userInfo: { $arrayElemAt: ["$userInfo", 0] }, // pick the first user match
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: payments,
      count: payments.length,
      message: "All payments fetched successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
      error: error.message,
    });
  }
};

exports.impersonateUser = async (req, res) => {
  try {
    const adminUserId = req.user.id;
    const adminUser = await User.findById(adminUserId);

    if (adminUser.role !== "superAdmin") {
      return res
        .status(403)
        .json({ success: false, message: "Access denied. Admins only." });
    }

    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    const payload = {
      email: user.email,
      id: user._id,
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "8hr",
    });

    const impersonationUrl = `${process.env.FRONTEND_URL}${user.lastVisited}`;

    return res.status(200).json({
      success: true,
      message: `Now impersonating ${user.email}`,
      token,
      user,
      id: user._id,
      role: user.role,

      redirectTo: `${impersonationUrl}?impersonateToken=${token}`,
    });
  } catch (error) {
    console.error("Impersonation Error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
};
