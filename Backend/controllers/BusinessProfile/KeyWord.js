const User = require("../../models/User");
const Keyword = require("../../models/BusinessProfileModels/Keywords");
const mongoose = require("mongoose");
const axios = require("axios");
const cron = require("node-cron");
const Users = require("../../models/User");
const BillingPlans = require("../../models/BillingsPlans/BillingPlan");
const {
  getBusinessProfileForUser,
  getProductsAndServicesForUser,
  getAllPackages,
  getPaymentDetails,
  getBillingDetails,
} = require("../../utils/FetchDataToGenerateAITopics");

const saveKeyword = async (req, res) => {
  try {
    if (!req.body || !req.body.keywords) {
      return res.status(400).json({
        success: false,
        message: "Keywords array is missing in the request body",
      });
    }

    const { keywords } = req.body;

    //console.log("Received keywords:", JSON.stringify(keywords));

    // Validate and prepare keywords
    if (!Array.isArray(keywords) || keywords.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Keywords must be a non-empty array",
      });
    }

    const keywordsArray = keywords.map((keyword, index) => {
      if (typeof keyword.keyword !== "string" || !keyword.keyword.trim()) {
        throw new Error(`Keyword at index ${index} must be a non-empty string`);
      }

      if (
        typeof keyword.searchVolume !== "number" ||
        isNaN(keyword.searchVolume)
      ) {
        throw new Error(
          `Search volume at index ${index} must be a valid number`
        );
      }

      if (!["Low", "Medium", "High"].includes(keyword.competitionLevel)) {
        throw new Error(
          `Competition level at index ${index} must be one of 'Low', 'Medium', or 'High'`
        );
      }

      // Trim spaces for all fields before saving
      return {
        keyword: keyword.keyword.trim(),
        searchVolume: keyword.searchVolume,
        competitionLevel: keyword.competitionLevel.trim(),
      };
    });

    // Proceed with saving keywords to the database
    const userId = await User.findById(req.user.id);
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User not found",
      });
    }

    let userKeyword = await Keyword.findOne({ user: userId });
    if (!userKeyword) {
      userKeyword = new Keyword({
        user: userId,
        keywords: keywordsArray,
      });
    } else {
      keywordsArray.forEach((newKeyword) => {
        const existingKeywordIndex = userKeyword.keywords.findIndex(
          (existingKeyword) => existingKeyword.keyword === newKeyword.keyword
        );

        if (existingKeywordIndex === -1) {
          userKeyword.keywords.push(newKeyword);
        } else {
          userKeyword.keywords[existingKeywordIndex] = newKeyword;
        }
      });
    }

    await userKeyword.save();

    return res.status(200).json({
      success: true,
      message: "Keywords saved successfully",
      data: userKeyword,
    });
  } catch (error) {
    console.error("Error while saving keywords:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to save keywords",
    });
  }
};

const updateKeyword = async (req, res) => {
  try {
    const { keywords } = req.body;

    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Find the existing keyword for the user
    let existingKeyword = await Keyword.findOne({
      user: userId,
    });

    if (!existingKeyword) {
      return res.status(404).json({
        success: false,
        message: "Keyword not found for this user",
      });
    }

    // Update the keyword data
    if (keywords) {
      existingKeyword.keywords = keywords;
    }

    await existingKeyword.save();

    return res.status(200).json({
      success: true,
      message: "Keyword updated successfully",
      data: existingKeyword,
    });
  } catch (error) {
    console.error("Error while updating keyword data", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getKeywords = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if the user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Find the keyword data for the user
    const userKeywords = await Keyword.findOne({
      user: userId,
    });

    if (!userKeywords) {
      return res.status(404).json({
        success: false,
        message: "Keywords not found for this user",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Keywords retrieved successfully",
      data: userKeywords,
    });
  } catch (error) {
    console.error("Error while retrieving keywords", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
// Fetch All Blogs for a User to generate remaining keywords
const getAllKeywordsForUser = async (userId) => {
  try {
    const objectIdUserId = mongoose.Types.ObjectId(userId);

    console.log(objectIdUserId, "objectIdUserId ");
    const keywordDocs = await Keyword.findById({ user: userId });
    if (!keywordDocs || keywordDocs.length === 0) {
      throw new Error("Keywords not found for this user");
    }

    console.log(keywordDocs, "Keywords found for user");

    // Extract keywords from the keywordDocs (which is an array)
    const keywords = keywordDocs.map((doc) => doc.keywords).flat();

    console.log(keywords, "Flattened keywords array");
    return keywords;
  } catch (error) {
    console.error("Error fetching blogs for user:", error.message);
    throw error;
  }
};

const deleteKeyWord = async (req, res) => {
  try {
    const { keywordToDelete } = req.body;

    // Ensure the keyword to delete is a non-empty string
    if (!keywordToDelete || !keywordToDelete._id) {
      return res.status(400).json({
        success: false,
        message: "Invalid keyword object provided",
      });
    }

    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    let existingKeyword = await Keyword.findOne({ user: userId });
    if (!existingKeyword) {
      return res.status(404).json({
        success: false,
        message: "Keyword not found for this user",
      });
    }

    // Filter out the keyword to delete
    const updatedKeywords = existingKeyword.keywords.filter(
      (keyword) => keyword._id.toString() !== keywordToDelete._id
    );

    if (updatedKeywords.length === existingKeyword.keywords.length) {
      return res.status(404).json({
        success: false,
        message: "Keyword not found",
      });
    }

    // Update the user's keywords
    existingKeyword.keywords = updatedKeywords;
    await existingKeyword.save();

    return res.status(200).json({
      success: true,
      message: "Keyword deleted successfully",
      data: existingKeyword,
    });
  } catch (error) {
    console.error("Error while deleting keyword:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const createSingleKeyword = async (req, res) => {
  try {
    const { newKeyword, searchVolume, competitionLevel } = req.body;
    const userId = req.user.id;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    let existingKeyword = await Keyword.findOne({ user: userId });

    if (!existingKeyword) {
      // If no existing document, create a new one with the single keyword
      existingKeyword = new Keyword({
        keywords: [],
        user: userId,
      });
    }
    // Check if the keyword already exists in the database
    if (existingKeyword.keywords.some((k) => k.keyword === newKeyword)) {
      return res.status(400).json({
        success: false,
        message:
          "The requested keywords already exist. Please try generating a new set of keywords or modify your request.",
      });
    }

    const keywordObj = {
      keyword: newKeyword,
      searchVolume: searchVolume || 0,
      competitionLevel: competitionLevel || "Medium",
    };
    existingKeyword.keywords.push(keywordObj);
    await existingKeyword.save();
    return res.status(200).json({
      success: true,
      message: "Keyword created successfully",
      data: existingKeyword,
    });
  } catch (error) {
    console.error("Error while creating keyword:", error);
    return res.status(500).json({
      success: false,
      message:
        "An error occurred while generating keywords. Please try again later or contact support if the issue persists.",
    });
  }
};

const saveKeyWordGeneratedByAI = async (
  userId,
  newKeyword,
  searchVolume,
  competitionLevel
) => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    let existingKeyword = await Keyword.findOne({ user: userId });

    if (!existingKeyword) {
      // If no existing document, create a new one with the single keyword
      existingKeyword = new Keyword({
        keywords: [],
        user: userId,
      });
    }
    // Check if the keyword already exists in the database
    if (existingKeyword.keywords.some((k) => k.keyword === newKeyword)) {
      return res.status(400).json({
        success: false,
        message: "Keyword already exists",
      });
    }

    const keywordObj = {
      keyword: newKeyword,
      searchVolume: searchVolume || 0,
      competitionLevel: competitionLevel || "Medium",
    };
    existingKeyword.keywords.push(keywordObj);
    await existingKeyword.save();
    return res.status(200).json({
      success: true,
      message: "Keyword created successfully",
      data: existingKeyword,
    });
  } catch (error) {
    console.error("Error while creating keyword:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
const getActiveUsers = async () => {
  try {
    const allUsers = await Users.find({ accountStatus: "Active" });
    const activeUsersWithPlans = [];
    const currentDate = new Date();

    // Loop through each active user
    for (const user of allUsers) {
      const billingPlan = await BillingPlans.findOne({ user: user._id });

      if (billingPlan) {
        const paymentDueDate = new Date(billingPlan.paymentDueDate);
        const isPlanValid =
          billingPlan.activePlan && paymentDueDate > currentDate;
        //billingPlan.paymentStatus === true;

        if (isPlanValid) {
          console.log(`Valid billing plan found for user: ${user._id}`);
          activeUsersWithPlans.push({
            ...user.toObject(),
            billingPlan,
          });
        } else {
          console.log(`No valid billing plan for user: ${user._id}`);
        }
      }
    }

    return activeUsersWithPlans;
  } catch (error) {
    console.error("Error fetching active users with billing plans:", error);
    return [];
  }
};

// Function to fetch blog count in billing period
const fetchkeywordCountInBillingPeriod = async (userId, planStart, planEnd) => {
  try {
    const allKeywords = await getAllKeywordsForUser(userId);
    console.log(allKeywords, `keywordsInPeriod of this ${userId}`);

    const startDate = new Date(planStart);
    const endDate = new Date(planEnd);

    // const keywordsInPeriod = allKeywords.filter(keyword => {
    //   const keywordCreatedAt = new Date(keyword.createdAt);
    //   return keywordCreatedAt >= startDate && keywordCreatedAt <= endDate;
    // });

    // //console.log(keywordsInPeriod, `keywordsInPeriod of this ${userId}`);
    // return keywordsInPeriod.length;
  } catch (error) {
    console.log("Error while fetching keyword in billing period", error);
    return 0;
  }
};

const generateKeywordsForActiveUsers = async () => {
  try {
    const activeUsers = await getActiveUsers();

    if (activeUsers.length === 0) {
      console.log("No active users found");
      return;
    }
    // Loop through each user and generate topics
    for (const user of activeUsers) {
      const userId = user._id;
      const billingDetails = await getBillingDetails(userId);
      const packageDetails = await getAllPackages();

      const currentDate = new Date();

      const activePlan = billingDetails.activePlan;
      const activePackage = packageDetails.packages.find(
        (pkg) => pkg.packageName === activePlan
      );

      if (!activePackage) {
        console.log(
          `No active package found for userId: ${userId} and plan: ${activePlan}`
        );
        continue;
      }

      const keyWordCount = parseInt(
        activePackage.keywordResearch.split(" ")[0],
        10
      );
      console.log(
        `User ${userId} has ${keyWordCount} keyword available under plan: ${activePlan}`
      );

      const paymentDetails = await getPaymentDetails(userId);

      const activePayments = paymentDetails
        .filter((payment) => {
          const paymentStart = new Date(payment.planStart);
          const paymentEnd = new Date(payment.paymentDueDate);
          return (
            payment.planName === activePlan &&
            // payment.paymentStatus === "Paid" &&
            paymentStart <= currentDate &&
            currentDate <= paymentEnd
          );
        })
        .sort((a, b) => new Date(b.planStart) - new Date(a.planStart));

      const activePayment = activePayments[0];
      if (!activePayment) {
        console.log(`No active payment found for userId: ${userId}`);
        continue;
      }

      const { planStart, paymentDueDate: planEnd } = activePayment;
      const totalKeywordInBillingPeriod = 10;
      //await fetchkeywordCountInBillingPeriod(userId, planStart, planEnd);

      if (totalKeywordInBillingPeriod < keyWordCount) {
        console.log(
          `User ${userId} has ${totalKeywordInBillingPeriod} keyword created in this billing period.`
        );
        const remainingKeywords = keyWordCount - totalKeywordInBillingPeriod;
        console.log(
          `Generating ${remainingKeywords} keyword for userId: ${userId}`
        );

        //Generate Keyword and save them
        await getAboutBusiness(userId, remainingKeywords);
        console.log(
          `Generated ${remainingKeywords} keyword for userId: ${userId}`
        );
      } else {
        console.log(
          `Keyword limit reached for userId: ${userId} in this billing period.`
        );
      }
    }
  } catch (error) {
    console.error("Error generating keyword:", error);
  }
};

const getAboutBusiness = async (userId, remainingKeywords) => {
  try {
    const { aboutBusiness, industryType } = await getBusinessProfileForUser(
      userId
    );

    const productsAndServices = await getProductsAndServicesForUser(userId);

    await analyzeKeyword(
      aboutBusiness,
      industryType,
      productsAndServices,
      remainingKeywords,
      userId
    );
  } catch (error) {
    console.log("Error while fetching business data", error);
  }
};

// A function to analyze the keyword (you need to integrate with the ChatGPT or any SEO API)
const analyzeKeyword = async () => {
  try {
    const openAISecretKey = process.env.OPENAI_SECRET_KEY;
    const prompt = `
      Generate a list of business-related SEO keywords with their estimated Google search volume and competition level (Low, Medium, or High). 
      Please format the data as a table with the following columns: 
      1. Keyword
      2. Estimated Google Search Volume
      3. Competition Level (Low, Medium, or High)

      Example of what you should return:
      | Keyword              | Search Volume  | Competition Level |
      |----------------------|----------------|-------------------|
      | Example Keyword 1    | 10,000         | High              |
      | Example Keyword 2    | 5,000          | Medium            |
      | Example Keyword 3    | 20,000         | Low               |

      Please generate at least 10 keywords.
    `;
    const data = {
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.5,
      max_tokens: 500,
      top_p: 1.0,
      frequency_penalty: 0.52,
      presence_penalty: 0.5,
      stop: ["\n"],
    };

    const url = "https://api.openai.com/v1/chat/completions";
    const response = await axios.post(url, data, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAISecretKey}`,
      },
    });
    console.log("Raw OpenAI Response:", response.data);

    const messageContent = response.data.choices[0].message.content;

    console.log("Response Message Content:", messageContent);

    const regexPatterns = [/\| (.*?) \| (\d[\d,]*) \| (Low|Medium|High) \|/g];
    let keywords = [];
    let match;

    // Try matching each regex pattern
    while ((match = regexPatterns[0].exec(messageContent)) !== null) {
      keywords.push({
        keyword: match[1],
        searchVolume: parseInt(match[2], 10),
        competitionLevel: match[3] || "Medium",
      });
    }

    console.log("Generated Keywords:", keywords);

    // Save each keyword generated by AI
    // for (const keyword of keywords) {
    //   await saveKeyWordGeneratedByAI(
    //     userId,
    //     keyword.keyword,
    //     keyword.searchVolume,
    //     keyword.competitionLevel
    //   );
    // }

    return keywords;
  } catch (error) {
    console.error("Error analyzing keyword:", error);
    return [];
  }
};

cron.schedule("30 17 * * *", async () => {
  console.log("Running daily blog topic generation job...");
  await generateKeywordsForActiveUsers();
  console.log("keyword generation job completed.");
});

module.exports = {
  saveKeyword,
  getKeywords,
  updateKeyword,
  deleteKeyWord,
  createSingleKeyword,
  analyzeKeyword,
};
