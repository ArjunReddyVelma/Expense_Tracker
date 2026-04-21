const toCents = (amount) => Math.round(Number(amount) * 100);
const fromCents = (amountInCents) => Number((amountInCents / 100).toFixed(2));

const simplifyGroupDebts = (summaryItems) => {
  const creditors = summaryItems
    .filter((item) => item.balance > 0)
    .map((item) => ({
      id: item.id,
      name: item.name,
      amountInCents: toCents(item.balance)
    }));

  const debtors = summaryItems
    .filter((item) => item.balance < 0)
    .map((item) => ({
      id: item.id,
      name: item.name,
      amountInCents: Math.abs(toCents(item.balance))
    }));

  const transactions = [];
  let creditorIndex = 0;
  let debtorIndex = 0;

  while (creditorIndex < creditors.length && debtorIndex < debtors.length) {
    const creditor = creditors[creditorIndex];
    const debtor = debtors[debtorIndex];
    const settledAmountInCents = Math.min(
      creditor.amountInCents,
      debtor.amountInCents
    );

    if (settledAmountInCents > 0) {
      transactions.push({
        fromName: debtor.name,
        toName: creditor.name,
        amount: fromCents(settledAmountInCents)
      });
    }

    creditor.amountInCents -= settledAmountInCents;
    debtor.amountInCents -= settledAmountInCents;

    if (creditor.amountInCents === 0) {
      creditorIndex += 1;
    }

    if (debtor.amountInCents === 0) {
      debtorIndex += 1;
    }
  }

  return transactions;
};

function BalanceSummary({ expenses, members }) {
  const netBalances = members.reduce((accumulator, member) => {
    accumulator[member._id] = {
      id: member._id,
      name: member.name,
      balance: 0
    };
    return accumulator;
  }, {});

  expenses.forEach((expense) => {
    (expense.balances || []).forEach((entry) => {
      const userId = entry.userId?._id || entry.userId;

      if (!netBalances[userId]) {
        return;
      }

      netBalances[userId].balance += Number(entry.balance || 0);
    });
  });

  const summaryItems = Object.values(netBalances);
  const transactions = simplifyGroupDebts(summaryItems);

  return (
    <div className="summary-list">
      <div className="summary-card">
        <strong>Net balances</strong>
        <div className="summary-card__list">
          {summaryItems.map((item) => (
            <div className="summary-card__line" key={item.id}>
              <strong>{item.name}</strong>
              {item.balance > 0
                ? ` should receive Rs. ${item.balance.toFixed(2)}`
                : item.balance < 0
                  ? ` owes Rs. ${Math.abs(item.balance).toFixed(2)}`
                  : " is settled up"}
            </div>
          ))}
        </div>
      </div>

      <div className="summary-card">
        <strong>Suggested settlements</strong>
        <div className="summary-card__list">
          {transactions.length ? (
            transactions.map((transaction, index) => (
              <div
                className="summary-card__line"
                key={`${transaction.fromName}-${transaction.toName}-${index}`}
              >
                <strong>{transaction.fromName}</strong>
                {" -> "}
                <strong>{transaction.toName}</strong>
                {` : Rs. ${Number(transaction.amount).toFixed(2)}`}
              </div>
            ))
          ) : (
            <span className="muted">No settlements yet.</span>
          )}
        </div>
      </div>
    </div>
  );
}

export default BalanceSummary;
