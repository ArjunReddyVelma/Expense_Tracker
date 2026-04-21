const express = require("express");
const {
  createExpense,
  getExpensesByGroup
} = require("../controllers/expenseController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", createExpense);
router.get("/:groupId", getExpensesByGroup);

module.exports = router;
