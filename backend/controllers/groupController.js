const mongoose = require("mongoose");
const Group = require("../models/Group");
const User = require("../models/User");

const createGroup = async (req, res) => {
  try {
    const { groupName, memberIds = [] } = req.body;

    if (!groupName || !groupName.trim()) {
      return res.status(400).json({ message: "Group name is required." });
    }

    const proposedMemberIds = Array.isArray(memberIds) ? memberIds : [];
    const normalizedMemberIds = [...new Set([req.user._id.toString(), ...proposedMemberIds])]
      .filter(Boolean);

    const validObjectIds = normalizedMemberIds.every((memberId) =>
      mongoose.Types.ObjectId.isValid(memberId)
    );

    if (!validObjectIds) {
      return res.status(400).json({ message: "One or more member IDs are invalid." });
    }

    const existingUsers = await User.find({
      _id: { $in: normalizedMemberIds }
    }).select("_id");

    if (existingUsers.length !== normalizedMemberIds.length) {
      return res.status(400).json({ message: "One or more members do not exist." });
    }

    const group = await Group.create({
      groupName: groupName.trim(),
      members: normalizedMemberIds,
      createdBy: req.user._id
    });

    const populatedGroup = await Group.findById(group._id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    return res.status(201).json({
      message: "Group created successfully.",
      group: populatedGroup
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ members: req.user._id })
      .populate("createdBy", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ groups });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

const getGroupById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid group ID." });
    }

    const group = await Group.findById(req.params.id)
      .populate("createdBy", "name email")
      .populate("members", "name email");

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    const isMember = group.members.some(
      (member) => member._id.toString() === req.user._id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ message: "You do not have access to this group." });
    }

    return res.status(200).json({
      group,
      expenses: []
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = {
  createGroup,
  getGroups,
  getGroupById
};
