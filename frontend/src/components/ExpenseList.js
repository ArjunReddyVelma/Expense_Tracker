function ExpenseList({ expenses }) {
  if (!expenses.length) {
    return (
      <div className="empty-state">
        <h3>No expenses yet</h3>
        <p className="muted">Add the first expense to start splitting costs.</p>
      </div>
    );
  }

  return (
    <div className="expense-list">
      {expenses.map((expense) => (
        <article className="expense-card" key={expense._id}>
          <div className="expense-card__top">
            <div>
              <strong>{expense.description}</strong>
              <div className="expense-card__meta">
                Added on {new Date(expense.createdAt).toLocaleDateString()}
              </div>
            </div>
            <span className="expense-card__amount">
              Rs. {Number(expense.totalAmount).toFixed(2)}
            </span>
          </div>

          <div>
            <div className="expense-card__meta">Members</div>
            <div className="chip-row">
              {expense.members.map((member) => (
                <span className="chip" key={member._id}>
                  {member.name}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="expense-card__meta">Payments</div>
            <div className="chip-row">
              {expense.payments.map((payment, index) => (
                <span className="chip" key={`${payment.userId?._id || index}-${index}`}>
                  {payment.userId?.name || "Unknown"} paid Rs.{" "}
                  {Number(payment.amount).toFixed(2)}
                </span>
              ))}
            </div>
          </div>

          {expense.transactions?.length ? (
            <div>
              <div className="expense-card__meta">Settlements</div>
              <div className="summary-list">
                {expense.transactions.map((transaction, index) => (
                  <div
                    className="balance-line"
                    key={`${transaction.fromUserId?._id || index}-${transaction.toUserId?._id || index}`}
                  >
                    <strong>{transaction.fromUserId?.name || "Unknown"}</strong>
                    {" -> "}
                    <strong>{transaction.toUserId?.name || "Unknown"}</strong>
                    {` : Rs. ${Number(transaction.amount).toFixed(2)}`}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}

export default ExpenseList;
