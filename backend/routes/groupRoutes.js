const express = require("express");
const {
  createGroup,
  getGroups,
  getGroupById
} = require("../controllers/groupController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", createGroup);
router.get("/", getGroups);
router.get("/:id", getGroupById);

module.exports = router;
