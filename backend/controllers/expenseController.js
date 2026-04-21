const mongoose = require("mongoose");
const Expense = require("../models/Expense");
const Group = require("../models/Group");
const {
  fromCents,
  simplifyDebts,
  toCents
} = require("../utils/splitAlgorithm");

const getAccessibleGroup = async (groupId) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    return null;
  }

  return Group.findById(groupId).populate("members", "name email");
};

const isMemberOfGroup = (group, userId) =>
  group.members.some((member) => member._id.toString() === userId.toString());

const calculateBalances = ({ totalAmount, members, payments }) => {
  const totalInCents = toCents(totalAmount);
  const memberCount = members.length;
  const baseShare = Math.floor(totalInCents / memberCount);
  const remainder = totalInCents % memberCount;

  const paidByUser = payments.reduce((accumulator, payment) => {
    const userId = String(payment.userId);
    const currentPaid = accumulator[userId] || 0;

    accumulator[userId] = currentPaid + toCents(payment.amount);
    return accumulator;
  }, {});

  return members.map((memberId, index) => {
    const userId = String(memberId);
    const shareInCents = baseShare + (index < remainder ? 1 : 0);
    const paidInCents = paidByUser[userId] || 0;
    const balanceInCents = paidInCents - shareInCents;

    return {
      userId,
      paid: fromCents(paidInCents),
      share: fromCents(shareInCents),
      balance: fromCents(balanceInCents)
    };
  });
};

const createExpense = async (req, res) => {
  try {
    const { description, totalAmount, groupId, members = [], payments = [] } = req.body;

    if (!description || !description.trim()) {
      return res.status(400).json({ message: "Expense description is required." });
    }

    const parsedTotalAmount = Number(totalAmount);

    if (Number.isNaN(parsedTotalAmount) || parsedTotalAmount <= 0) {
      return res.status(400).json({ message: "Total amount must be greater than 0." });
    }

    if (!Array.isArray(members) || members.length === 0) {
      return res.status(400).json({ message: "At least one member must be selected." });
    }

    if (!Array.isArray(payments) || payments.length === 0) {
      return res.status(400).json({ message: "At least one payment is required." });
    }

    const group = await getAccessibleGroup(groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    if (!isMemberOfGroup(group, req.user._id)) {
      return res.status(403).json({ message: "You do not have access to this group." });
    }

    const groupMemberIds = group.members.map((member) => member._id.toString());
    const normalizedMembers = [...new Set(members.map(String).filter(Boolean))];

    if (
      normalizedMembers.some((memberId) => !mongoose.Types.ObjectId.isValid(memberId))
    ) {
      return res.status(400).json({ message: "One or more expense members are invalid." });
    }

    if (normalizedMembers.some((memberId) => !groupMemberIds.includes(memberId))) {
      return res.status(400).json({ message: "Expense members must belong to the group." });
    }

    const normalizedPayments = payments.map((payment) => ({
      userId: String(payment.userId || ""),
      amount: Number(payment.amount)
    }));

    const invalidPayment = normalizedPayments.some(
      (payment) =>
        !mongoose.Types.ObjectId.isValid(payment.userId) ||
        !groupMemberIds.includes(payment.userId) ||
        Number.isNaN(payment.amount) ||
        payment.amount < 0
    );

    if (invalidPayment) {
      return res.status(400).json({ message: "Payments must use valid group members." });
    }

    const totalPaid = normalizedPayments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

    if (Math.abs(totalPaid - parsedTotalAmount) > 0.01) {
      return res.status(400).json({
        message: "The sum of payments must match the total expense amount."
      });
    }

    const balances = calculateBalances({
      totalAmount: parsedTotalAmount,
      members: normalizedMembers,
      payments: normalizedPayments
    });
    const transactions = simplifyDebts(balances);

    const expense = await Expense.create({
      description: description.trim(),
      totalAmount: parsedTotalAmount,
      groupId,
      members: normalizedMembers,
      payments: normalizedPayments,
      balances,
      transactions
    });

    const populatedExpense = await Expense.findById(expense._id)
      .populate("members", "name email")
      .populate("payments.userId", "name email")
      .populate("balances.userId", "name email")
      .populate("transactions.fromUserId", "name email")
      .populate("transactions.toUserId", "name email");

    return res.status(201).json({
      message: "Expense added successfully.",
      expense: populatedExpense
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

const getExpensesByGroup = async (req, res) => {
  try {
    const group = await getAccessibleGroup(req.params.groupId);

    if (!group) {
      return res.status(404).json({ message: "Group not found." });
    }

    if (!isMemberOfGroup(group, req.user._id)) {
      return res.status(403).json({ message: "You do not have access to this group." });
    }

    const expenses = await Expense.find({ groupId: req.params.groupId })
      .populate("members", "name email")
      .populate("payments.userId", "name email")
      .populate("balances.userId", "name email")
      .populate("transactions.fromUserId", "name email")
      .populate("transactions.toUserId", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ expenses });
  } catch (error) {
    return res.status(500).json({ message: "Server error.", error: error.message });
  }
};

module.exports = {
  calculateBalances,
  createExpense,
  getExpensesByGroup,
  simplifyDebts
};
