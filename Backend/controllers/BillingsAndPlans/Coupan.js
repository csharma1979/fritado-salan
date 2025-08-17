const Coupon = require("../../models/BillingsPlans/Coupan");

// **1. Create a new coupon**
exports.createCoupon = async (req, res) => {
  try {
    const { code, discountAmount, expiryDate, startDate } = req.body;

    const existingCoupon = await Coupon.findOne({ code });
    if (existingCoupon)
      return res.status(400).json({ message: "Coupon already exists" });

    const newCoupon = new Coupon({
      code,
      discountAmount,
      expiryDate,
      startDate,
    });
    await newCoupon.save();

    res
      .status(201)
      .json({ message: "Coupon created successfully", coupon: newCoupon });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// **2. Delete a coupon**
exports.deleteCoupon = async (req, res) => {
  try {
    const { code } = req.params;
    const deletedCoupon = await Coupon.findOneAndDelete({ code });

    if (!deletedCoupon)
      return res.status(404).json({ message: "Coupon not found" });

    res.json({ message: "Coupon deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};

// **3. Validate a coupon**
exports.validateCoupon = async (req, res) => {
  try {
    const { code } = req.body;

    const coupon = await Coupon.findOne({ code });

    if (!coupon) {
      console.log("Coupon does not exist.");
      return res.status(404).json({ message: "Invalid coupon" });
    }

    const currentDate = new Date();

    if (
      !coupon.isActive ||
      currentDate < coupon.startDate ||
      currentDate > coupon.expiryDate
    ) {
      console.log("Coupon is expired or inactive.");
      return res.status(400).json({ message: "Coupon expired or inactive" });
    }
    if (coupon.discountAmount.includes('%')) {
      isPercentage = true;
      // Remove the '%' sign and convert it to a number
      discountAmount = parseFloat(coupon.discountAmount.replace('%', ''));
    } else {
      isPercentage = false;
      discountAmount = parseFloat(coupon.discountAmount); // For fixed amount
    }
    res.json({ discountAmount, isPercentage });

   // res.json({ discountAmount: coupon.discountAmount });
  } catch (error) {
    console.error("Validate Coupon Error:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

// **4. Fetch all coupons**
exports.getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find();
    res.status(200).json(coupons);
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
};
