const express = require("express");
const path = require("path");
const app = express();
const axios = require("axios");
const database = require("./config/database");
const dotenv = require("dotenv");
const userRoutes = require("./routes/user");
const scrapeRoute = require("./routes/scrape");
const Blogtopicgenerator = require("./routes/Blogtopicgenerator");
const ProjectRoute = require("./routes/ProjectRoute");
const BusinessProfileRoute = require("./routes/BusinessProfileRoute");
const PaymentRoutes = require("./routes/PaymentRoutes");
const PromptRoute = require("./routes/PromptRoute");
const PackageManagerRoute = require("./routes/superAdminRoute/packageManagerRoute");
const WebsiteRoute = require("./routes/connectWebsiteRoute");
const UserManagerRouter = require("./routes/superAdminRoute/userManagerRoute");
const auth = require("./middlewares/auth");
const articleRoutes = require("./routes/dummyRoute");
const googleAnalytics = require("./routes/SocialMedia/googleAnalytics");
const linkedinRoutes = require("./routes/SocialMedia/linkedinRoutes");
const cors = require("cors");
const bodyParser = require("body-parser");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const GenerateBlogTopicUsingAI = require("./controllers/BlogTopicGenerator/GenerateBlogTopicUsingAI");
const SocialMediaBlog = require("./routes/SocialMediaBlog");
const facebookRoute = require("./routes/SocialMedia/facebookRoute");
const helpCenterRoute = require("./routes/helpCenterRoute");
const redditRoute = require("./routes/SocialMedia/redditRoute");
const CoupanRoute = require("./routes/CoupanRoute");
const LeadRoutes = require("./routes/LeadRoute/LeadRoutes");
const SmtpRoute = require("./routes/EmailRoute/SmtpRoute");
const CampaignRoute = require("./routes/LeadRoute/CampaignRoute");
const ContactRoute = require("./routes/LeadRoute/ContactRoute");

require("dotenv").config();
const PORT = process.env.PORT;

database.connect();

app.use(
  session({
    secret: "yourSecretStringHere",
    resave: false,
    saveUninitialized: true,
  })
);

app.use(bodyParser.urlencoded({ extended: false, limit: "10mb" }));
// app.use(express.json());
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
app.use(
  cors({
    origin: "https://platform.fritado.com",
    credentials: true,
  })
);
app.use(express.urlencoded({ extended: true }));

// Morgan Setup for logging
//app.use(morgan('combined'));

app.use(express.static(path.join(__dirname, "public")));
app.use(
  "/blog-images",
  express.static(path.join(__dirname, "controllers", "BlogImage"))
);

app.use(
  "/linkedin-blog-images",
  express.static(path.join(__dirname, "controllers", "LinkedinBlogImage"))
);

//routes https://platform.fritado.com
//http://localhost:30001

app.use("/api/auth", userRoutes);
app.use("/api/scrape", scrapeRoute);
app.use("/api/openAi", Blogtopicgenerator);
app.use("/api/domainName", ProjectRoute);
app.use("/api/businessProfile", BusinessProfileRoute);
app.use("/api/payment", PaymentRoutes);
app.use("/api/prompts", PromptRoute);
app.use("/api/super-admin/package", PackageManagerRoute);
app.use("/api/super-admin/user-package", UserManagerRouter);
app.use("/api/article", articleRoutes);
app.use("/api/connect", WebsiteRoute);
app.use("/api/analytics", googleAnalytics);
app.use("", linkedinRoutes);
app.use("/api/social-post", SocialMediaBlog);
app.use("/api/facebook", facebookRoute);
app.use("/api", helpCenterRoute);

app.use("/reddit", redditRoute);
app.use("/api/coupons", CoupanRoute);
app.use("/api/lead", LeadRoutes);
app.use("/api/campaign", CampaignRoute);
app.use("/api", SmtpRoute);
app.use("/api/contacts", ContactRoute);

//default routes
app.get("/", (req, res) => {
  return res.json({
    success: true,
    message: "Your server is up and running....",
  });
});

// logout route
app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "Strict",
    secure: true,
    domain: ".fritado.com",
  });
  return res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

app.head("/api/check-webhook", async (req, res) => {
  const { url } = req.query;

  if (!url) {
    return res.status(400).json({ error: "Missing URL parameter" });
  }

  try {
    const response = await axios.head(url);
    // console.log(response, "webhook url status response");
    if (response.status === 200) {
      return res.status(200).json({ status: "active" });
    } else {
      return res.status(200).json({ status: "inactive" });
    }
  } catch (error) {
    if (error.response) {
      if (error.response.status === 405) {
        // HEAD not allowed, try GET request
        try {
          const getResponse = await axios.get(url, { timeout: 5000 });
          console.log(getResponse, "getResponse");
          return res.status(200).json({
            status: "active",
            message: "HEAD not allowed, GET succeeded",
          });
        } catch (getError) {
          return res
            .status(200)
            .json({ status: "inactive", message: "Both HEAD and GET failed" });
        }
      }
      return res.status(200).json({
        status: "inactive",
        message: `Response status: ${error.response.status}`,
      });
    } else if (error.code === "ENOTFOUND") {
      return res
        .status(200)
        .json({ status: "inactive", message: "URL not found" });
    } else {
      return res.status(500).json({ error: "Internal server error" });
    }
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`App is listening at ${PORT}`);
});
