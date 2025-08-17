const axios = require("axios");
const cron = require("node-cron");
const Users = require("../../models/User");
const BillingPlans = require("../../models/BillingsPlans/BillingPlan");
const {
  getKeywordsForUser,
  getLocationForUser,
  getBusinessProfileForUser,
  getProductsAndServicesForUser,
  getAllBlogsForUser,
  getAllPackages,
  getPaymentDetails,
  getBillingDetails,
  saveBlogTopic,
} = require("../../utils/FetchDataToGenerateAITopics");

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

// Main function to generate topics for all active users
const generateBlogTopicsForActiveUsers = async () => {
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
      const blogCount = parseInt(activePackage.blogPost.split(" ")[0], 10);
      console.log(
        `User ${userId} has ${blogCount} blog posts available under plan: ${activePlan}`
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
      console.log(activePayment, "activePayment");
      const { planStart, paymentDueDate: planEnd } = activePayment;
      const totalBlogsInBillingPeriod = await fetchBlogCountInBillingPeriod(
        userId,
        planStart,
        planEnd
      );

      if (totalBlogsInBillingPeriod < blogCount) {
        console.log(
          `User ${userId} has ${totalBlogsInBillingPeriod} blogs created in this billing period.`
        );
        const remainingBlogs = blogCount - totalBlogsInBillingPeriod;
        console.log(
          `Generating ${remainingBlogs} blog topics for userId: ${userId}`
        );

        //Generate topics and save them
        await getAboutBusiness(userId, remainingBlogs);
        console.log(
          `Generated ${remainingBlogs} blog topics for userId: ${userId}`
        );
      } else {
        console.log(
          `Blog limit reached for userId: ${userId} in this billing period.`
        );
      }
    }
  } catch (error) {
    console.error("Error generating blog topics:", error);
  }
};

// Function to fetch blog count in billing period
const fetchBlogCountInBillingPeriod = async (userId, planStart, planEnd) => {
  try {
    const allBlogs = await getAllBlogsForUser(userId);

    const startDate = new Date(planStart);
    const endDate = new Date(planEnd);

    const blogsInPeriod = allBlogs.filter((blog) => {
      const blogDate = new Date(blog.createdAt);
      return (
        blogDate >= startDate &&
        blogDate <= endDate &&
        (blog.blogPostingStatus === "Published" ||
          blog.blogPostingStatus === "Pending")
      );
    });

    return blogsInPeriod.length;
  } catch (error) {
    console.log("Error while fetching blog count in billing period", error);
    return 0;
  }
};

//fetching business data to generate blog topic using AI
const getAboutBusiness = async (userId, remainingBlogs) => {
  try {
    const { aboutBusiness, industryType } = await getBusinessProfileForUser(
      userId
    );
    const keywords = await getKeywordsForUser(userId);
    const productsAndServices = await getProductsAndServicesForUser(userId);
    const location = await getLocationForUser(userId);

    await getOpenAITopics(
      aboutBusiness,
      keywords,
      industryType,
      productsAndServices,
      location,
      remainingBlogs,
      userId
    );
  } catch (error) {
    console.log("Error while fetching business data", error);
  }
};

//function to generate blog topic using AI
const getOpenAITopics = async (
  aboutBusiness,
  keywords,
  industryType,
  productsAndServices,
  location,
  blogCount,
  userId
) => {
  try {
    const generatedTopics = await fetchOpenAITopics(
      aboutBusiness,
      keywords,
      industryType,
      productsAndServices,
      location,
      blogCount
    );

    const cleanedTopics = generatedTopics
      .map((topic) => {
        // Remove inverted commas and numbers
        return topic
          .replace(/^[\d."]+/g, "")
          .replace(/"/g, "")
          .trim();
      })
      .filter((topic) => topic.trim() !== "");

    //console.log(`Cleaned topics for userId ${userId}:`, cleanedTopics);
    await saveBlogTopic(userId, cleanedTopics);
  } catch (error) {
    console.log("Error while fetching topics:", error);
  }
};

const fetchOpenAITopics = async (
  aboutBusiness,
  keywords,
  industryType,
  productsAndServices,
  location,
  maxTopics
) => {
  const openAISecretKey = process.env.OPENAI_SECRET_KEY;

  const prompt = `As an SEO and content expert, please provide me with a comprehensive list of blog topics based on the following information, without needing to include the rationale or conclusions.
    1. About Business - ${aboutBusiness}
    2. Industry type - ${industryType}
    3. Keywords - ${keywords}
    4. Product And Services - ${productsAndServices}
    5. Location - ${location}
  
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
    max_tokens: 2500,
    top_p: 1.0,
    frequency_penalty: 0.52,
    presence_penalty: 0.5,
    stop: ["11."],
  };

  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      data,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAISecretKey}`,
        },
      }
    );

    const responseData = response.data;
    const generatedTopics = responseData.choices[0].message.content
      .split("\n")
      .map((topic) => topic.trim())
      .filter((topic) => topic.length > 0);
    return generatedTopics.slice(0, maxTopics);
  } catch (error) {
    throw new Error("Error while fetching topics from OpenAI");
  }
};

//Schedule cron job to run daily at midnight
cron.schedule("30 17 * * *", async () => {
  console.log("Running daily blog topic generation job...");
  await generateBlogTopicsForActiveUsers();
  console.log("Blog topic generation job completed.");
});
