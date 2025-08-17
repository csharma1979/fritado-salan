const express = require("express");
const { createCoupon, deleteCoupon, validateCoupon , getAllCoupons} = require("../controllers/BillingsAndPlans/Coupan");

const router = express.Router();

router.post("/create", createCoupon); 
router.delete("/delete/:code", deleteCoupon); 
router.post("/validate", validateCoupon);
router.get("/get-all", getAllCoupons);  

module.exports = router;
