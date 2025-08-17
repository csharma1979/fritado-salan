const Lead = require("../../models/Lead/LeadModel");
const Users = require("../../models/User");
const axios = require("axios");
const cron = require("node-cron");
const { Parser } = require("json2csv");
const { parse } = require("csv-parse/sync");
const { GoogleGenAI } = require("@google/genai");
const LeadPromptModel = require("../../models/Lead/LeadPromptModel");
const {
  getBillingDetails,
  getAllPackages,
  getPaymentDetails,
} = require("../../utils/FetchDataToGenerateAITopics");
const BillingPlans = require("../../models/BillingsPlans/BillingPlan");
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// CREATE
exports.createLead = async (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: "Name and Email are required." });
    }

    const leadData = {
      ...req.body,
      date: req.body.date || new Date(), // set default date if not provided
    };

    const newLead = await Lead.create(leadData);
    res.status(201).json(newLead);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// READ ALL
exports.getAllLeadsForUser = async (req, res) => {
  try {
    const userId = req.user.id; // Extract user ID from the authenticated user's data
    if (!userId) {
      return res
        .status(400)
        .json({ success: false, message: "User ID is required" });
    }

    // Fetch leads for the user from the database
    const leads = await Lead.find({ user: userId }).exec();

    if (!leads || leads.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "No leads found for this user" });
    }

    return res.status(200).json({
      success: true,
      message: "Leads fetched successfully",
      leads,
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE
exports.deleteLead = async (req, res) => {
  try {
    const deletedLead = await Lead.findByIdAndDelete(req.params.id);
    if (!deletedLead)
      return res.status(404).json({ message: "Lead not found" });
    res.status(200).json({ message: "Lead deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/************************************************* generate lead ********************************************************* */

const fetchLeadCountInBillingPeriod = async (
  userId,
  planStart,
  paymentDueDate
) => {
  try {
    const count = await Lead.countDocuments({
      user: userId,
      createdAt: { $gte: new Date(planStart), $lte: new Date(paymentDueDate) },
    });
    return count;
  } catch (error) {
    console.error("Error fetching lead count in billing period:", error);
    return 0;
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
          // console.log(`Valid billing plan found for user: ${user._id}`);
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

const generateLeadsForActiveUsers = async () => {
  try {
    const activeUsers = await getActiveUsers(); // same as blog logic

    if (activeUsers.length === 0) {
      console.log("No active users found.");
      return;
    }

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
          `No package found for user ${userId} with plan ${activePlan}`
        );
        continue;
      }

      const leadsCountLimit = parseInt(
        activePackage.leadFlowAutomation.split(" ")[0],
        10
      );
      const paymentDetails = await getPaymentDetails(userId);

      const activePayments = paymentDetails
        .filter((payment) => {
          const paymentStart = new Date(payment.planStart);
          const paymentEnd = new Date(payment.paymentDueDate);
          return (
            payment.planName === activePlan &&
            paymentStart <= currentDate &&
            currentDate <= paymentEnd
          );
        })
        .sort((a, b) => new Date(b.planStart) - new Date(a.planStart));

      const activePayment = activePayments[0];
      if (!activePayment) {
        console.log(`No valid payment found for user: ${userId}`);
        continue;
      }

      const { planStart, paymentDueDate } = activePayment;
      const leadsGenerated = await fetchLeadCountInBillingPeriod(
        userId,
        planStart,
        paymentDueDate
      );

      const remainingLeads = leadsCountLimit - leadsGenerated;

      if (remainingLeads <= 0) {
        console.log(`Lead limit reached for user: ${userId}`);
        continue;
      }

      console.log(`Generating ${remainingLeads} leads for user: ${userId}`);

      const leadPromptData = await LeadPromptModel.findOne({ user: userId });

      if (!leadPromptData || !leadPromptData.leadPrompt) {
        console.log(`No lead prompt found for user: ${userId}`);
        continue;
      }

      //function to generate lead using gemini
      const generatedLeads = await generateLeadData(
        leadPromptData.leadPrompt,
        remainingLeads,
        userId
      );

      if (generatedLeads.length > 0) {
        const parser = new Parser();
        const csv = parser.parse(generatedLeads);
        console.log(`Generated CSV for user: ${userId}\n${csv}`);
      } else {
        console.log(`No leads generated for user: ${userId}`);
      }
    }
  } catch (error) {
    console.error("Error generating leads:", error);
  }
};

const generateLeadData = async (leadPrompt, count, userId) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: leadPrompt }] }],
    });

    const resultText = response?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!resultText) {
      console.error("No text returned from Gemini.");
      return [];
    }

    // Clean up markdown CSV formatting
    const cleaned = resultText.replace(/```csv|```/g, "").trim();

    // Convert CSV string to JSON
    const records = parse(cleaned, {
      columns: true,
      skip_empty_lines: true,
    });

    // console.log("Parsed CSV Records:\n", records);

    const normalizedLeads = records
      .slice(0, count)
      .filter(
        (lead) => lead["Email Address"] && lead["Email Address"].trim() !== ""
      )
      .map((lead) => ({
        user: userId,
        name: lead["Full Name"] || "",
        company: lead["Company Name"] || "",
        email: lead["Email Address"] || "",
        contact: lead["Phone Number"] || "",
        businessDomain: lead["Industry"] || "",
        address: lead["Website URL"] || "",
        date: new Date(),
      }));

    await Lead.insertMany(normalizedLeads);
    console.log(`✅ ${normalizedLeads.length} leads saved for user: ${userId}`);

    return normalizedLeads;
  } catch (error) {
    console.error("Error generating lead data from Gemini API:", error.message);
    return [];
  }
};

cron.schedule("0 */2 * * *", async () => {
  console.log("Cron job triggered: Starting lead generation.");
  await generateLeadsForActiveUsers();
});

// const generateLeadData = async (leadPrompt) => {
//   const openAISecretKey = process.env.OPENAI_SECRET_KEY;

//   const data = {
//     model: "gpt-3.5-turbo",
//     messages: [
//       {
//         role: "user",
//         content: leadPrompt,
//       },
//     ],
//     temperature: 0.5,
//     max_tokens: 2500,
//     top_p: 1.0,
//     frequency_penalty: 0.52,
//     presence_penalty: 0.5,
//     stop: ["11."],
//   };

//   try {
//     const response = await axios.post(
//       "https://api.openai.com/v1/chat/completions",
//       data,
//       {
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${openAISecretKey}`,
//         },
//       }
//     );

//     console.log(response.data.choices[0].message.content, "AI Response");
//     const responseData = response.data;
//     // const generatedTopics = responseData.choices[0].message.content
//     //   .split("\n")
//     //   .map((topic) => topic.trim())
//     //   .filter((topic) => topic.length > 0);
//     return responseData;
//   } catch (error) {
//     throw new Error("Error while fetching topics from OpenAI");
//   }
// };

// const generateLeads = async () => {
//   console.log("Lead generation started.");

//   try {
//     const leads = await LeadPromptModel.find();

//     for (const lead of leads) {
//       try {
//         const leadPrompt = lead.leadPrompt;

//         const generatedData = await generateLeadData(leadPrompt);

//         if (Array.isArray(generatedData) && generatedData.length > 0) {
//           try {
//             const fields = ['Full Name', 'Company Name', 'Website URL', 'Email Address', 'Phone Number'];
//             const parser = new Parser({ fields });
//             const csv = parser.parse(generatedData);

//             console.log("Generated CSV:\n", csv);

//             // Optional: Save or send CSV
//             // fs.writeFileSync(`./output/leads-${lead._id}.csv`, csv);
//           } catch (err) {
//             console.error("CSV conversion error:", err.message);
//           }
//         } else {
//           console.warn(`No valid data generated for prompt: "${leadPrompt}"`);
//         }

//         console.log(`Lead ${lead._id} processed.`);
//       } catch (error) {
//         console.error(`Error processing lead "${lead.leadPrompt}":`, error.message);
//       }
//     }
//   } catch (error) {
//     console.error("Error fetching lead prompts:", error.message);
//   }

//   console.log("Lead generation finished.");
// };
