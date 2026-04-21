const toCents = (amount) => Math.round(Number(amount) * 100);
const fromCents = (amountInCents) => Number((amountInCents / 100).toFixed(2));

const getMaxCreditIndex = (amounts) => {
  let index = 0;

  for (let currentIndex = 1; currentIndex < amounts.length; currentIndex += 1) {
    if (amounts[currentIndex] > amounts[index]) {
      index = currentIndex;
    }
  }

  return index;
};

const getMaxDebitIndex = (amounts) => {
  let index = 0;

  for (let currentIndex = 1; currentIndex < amounts.length; currentIndex += 1) {
    if (amounts[currentIndex] < amounts[index]) {
      index = currentIndex;
    }
  }

  return index;
};

const normalizeBalances = (balances) => {
  if (Array.isArray(balances)) {
    return balances.map((entry) => ({
      userId: String(entry.userId),
      balance: Number(entry.balance)
    }));
  }

  return Object.entries(balances || {}).map(([userId, balance]) => ({
    userId: String(userId),
    balance: Number(balance)
  }));
};

const minCashFlowRecursive = (participants, amountsInCents, transactions) => {
  const creditorIndex = getMaxCreditIndex(amountsInCents);
  const debtorIndex = getMaxDebitIndex(amountsInCents);

  if (
    amountsInCents[creditorIndex] === 0 &&
    amountsInCents[debtorIndex] === 0
  ) {
    return transactions;
  }

  const settledAmountInCents = Math.min(
    amountsInCents[creditorIndex],
    Math.abs(amountsInCents[debtorIndex])
  );

  amountsInCents[creditorIndex] -= settledAmountInCents;
  amountsInCents[debtorIndex] += settledAmountInCents;

  transactions.push({
    fromUserId: participants[debtorIndex].userId,
    toUserId: participants[creditorIndex].userId,
    amount: fromCents(settledAmountInCents)
  });

  return minCashFlowRecursive(participants, amountsInCents, transactions);
};

const simplifyDebts = (balances) => {
  const participants = normalizeBalances(balances).filter(
    (entry) => !Number.isNaN(entry.balance)
  );

  if (!participants.length) {
    return [];
  }

  const amountsInCents = participants.map((entry) => toCents(entry.balance));
  return minCashFlowRecursive(participants, amountsInCents, []);
};

module.exports = {
  simplifyDebts,
  toCents,
  fromCents
};
