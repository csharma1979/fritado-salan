const axios = require("axios");
const Facebook = require("../../models/SocialMedia/FacebookModel");

// Function to check if the user has already connected their Facebook account
const checkConnectionStatus = async (req, res) => {
  const { userId } = req.body;

  try {
    const facebookAccount = await Facebook.findOne({ userId });
    if (facebookAccount) {
      return res.json({ connected: true });
    }
    return res.json({ connected: false });
  } catch (error) {
    console.error("Error checking connection status:", error);
    res
      .status(500)
      .json({ error: "Failed to check Facebook connection status" });
  }
};

const connectFacebook = async (req, res) => {
  const { userId, shortLivedToken } = req.body;

  try {
    // Exchange short-lived token for long-lived token
    const tokenResponse = await axios.get(
      `https://graph.facebook.com/v12.0/oauth/access_token`,
      {
        params: {
          grant_type: "fb_exchange_token",
          client_id: process.env.FB_APP_ID,
          client_secret: process.env.FB_APP_SECRET,
          fb_exchange_token: shortLivedToken,
        },
      }
    );

    const longLivedToken = tokenResponse.data.access_token;

    // Get Facebook profile details
    const profileResponse = await axios.get(`https://graph.facebook.com/me`, {
      params: {
        access_token: longLivedToken,
        fields: "id,first_name,last_name,email,picture",
      },
    });
    console.log(profileResponse, "profileresposne of fb");
    const {
      id: facebookId,
      first_name: firstName,
      last_name: lastName,
      email,
      picture,
    } = profileResponse.data;

    // Get user's pages
    const pagesResponse = await axios.get(
      `https://graph.facebook.com/me/accounts`,
      {
        params: { access_token: longLivedToken },
      }
    );

    const pages = pagesResponse.data.data.map((page) => ({
      pageId: page.id,
      pageName: page.name,
      pageAccessToken: page.access_token,
    }));

    // Calculate token expiry (60 days from now)
    const tokenExpiry = new Date();
    tokenExpiry.setDate(tokenExpiry.getDate() + 60);

    // Save or update Facebook account in the database
    const existingFacebookAccount = await Facebook.findOne({ userId });
    if (existingFacebookAccount) {
      existingFacebookAccount.facebookAccessToken = longLivedToken;
      existingFacebookAccount.tokenExpiry = tokenExpiry;
      existingFacebookAccount.pages = pages;
      existingFacebookAccount.firstName = firstName;
      existingFacebookAccount.lastName = lastName;
      existingFacebookAccount.email = email;
      existingFacebookAccount.profilePicture = picture?.data?.url || null;
      await existingFacebookAccount.save();
    } else {
      const newFacebookAccount = new Facebook({
        userId,
        facebookId,
        facebookAccessToken: longLivedToken,
        tokenExpiry,
        pages,
        firstName,
        lastName,
        email,
        profilePicture: picture?.data?.url || null,
      });
      await newFacebookAccount.save();
    }

    res.json({ message: "Facebook account connected successfully!" });
  } catch (error) {
    console.error(
      "Error connecting Facebook account:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to connect Facebook account" });
  }
};

const postToPage = async (req, res) => {
  //const { userId, pageId, message } = req.body;
  const message = "Hello world";
  try {
    // const facebookAccount = await Facebook.findOne({ userId });
    // if (!facebookAccount) {
    //   return res.status(404).json({ error: "Facebook account not found" });
    // }

    // const page = facebookAccount.pages.find((p) => p.pageId === pageId);
    // if (!page) {
    //   return res.status(404).json({ error: "Page not found" });
    // }
    const pageId = "390375274155313";
    const pageAccessToken = `EAAFQcsD3zBEBO8x9sxLa3hH7RgyDIJaNE7ySvt5X3FW4UhGxs84TeGajcx3Al2PGwFgDEfUGD4HCGzGDHvcvzvRIx45JMyXNvQMWR0u3wkRolIay3yLllpmgZA20UUF9p9kWEZBcBd1nS7sOxeqGRCq5jDRZBixxCIdVnzwwHWujPxxZCJVDDYFqua2dFzNLoXkArZAIZBNmGszQZDZD`;

    const postResponse = await axios.post(
      `https://graph.facebook.com/${pageId}/feed`,
      {
        message,
      },
      {
        params: {
          access_token: pageAccessToken,
        },
      }
    ); 
    console.log(postResponse , "post successfully")
    return res.status(200).json({
      success: true,
      messaage: "Successfully posted",
      data: postResponse,
    });
  } catch (error) {
    console.error(
      "Error posting to Facebook page:",
      error.response?.data || error.message
    );
    res.status(500).json({ error: "Failed to post to Facebook page" });
  }
};

module.exports = {
  connectFacebook,
  checkConnectionStatus,
  postToPage,
};
