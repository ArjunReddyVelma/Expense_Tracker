import { useEffect, useState } from "react";

const createInitialPayments = (members) => [
  {
    userId: members[0]?._id || "",
    amount: ""
  }
];

function AddExpenseForm({ groupId, members, onSubmit, isSubmitting, error }) {
  const [formData, setFormData] = useState({
    description: "",
    totalAmount: "",
    members: members.map((member) => member._id),
    payments: createInitialPayments(members)
  });

  useEffect(() => {
    setFormData({
      description: "",
      totalAmount: "",
      members: members.map((member) => member._id),
      payments: createInitialPayments(members)
    });
  }, [members]);

  const handleInputChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const handleMemberToggle = (memberId) => {
    setFormData((current) => ({
      ...current,
      members: current.members.includes(memberId)
        ? current.members.filter((idValue) => idValue !== memberId)
        : [...current.members, memberId]
    }));
  };

  const handlePaymentChange = (index, field, value) => {
    setFormData((current) => ({
      ...current,
      payments: current.payments.map((payment, paymentIndex) =>
        paymentIndex === index ? { ...payment, [field]: value } : payment
      )
    }));
  };

  const handleAddPaymentRow = () => {
    setFormData((current) => ({
      ...current,
      payments: [...current.payments, { userId: members[0]?._id || "", amount: "" }]
    }));
  };

  const handleRemovePaymentRow = (index) => {
    setFormData((current) => ({
      ...current,
      payments: current.payments.filter((_, paymentIndex) => paymentIndex !== index)
    }));
  };

  const paymentTotal = formData.payments.reduce(
    (sum, payment) => sum + (Number(payment.amount) || 0),
    0
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    const payload = {
      description: formData.description,
      totalAmount: Number(formData.totalAmount),
      groupId,
      members: formData.members,
      payments: formData.payments.map((payment) => ({
        userId: payment.userId,
        amount: Number(payment.amount)
      }))
    };

    const didSave = await onSubmit(payload);

    if (didSave) {
      setFormData({
        description: "",
        totalAmount: "",
        members: members.map((member) => member._id),
        payments: createInitialPayments(members)
      });
    }
  };

  return (
    <form className="form-grid" onSubmit={handleSubmit}>
      <div className="field-group">
        <label htmlFor="description">Description</label>
        <input
          id="description"
          name="description"
          placeholder="Dinner bill"
          type="text"
          value={formData.description}
          onChange={handleInputChange}
        />
      </div>

      <div className="field-group">
        <label htmlFor="totalAmount">Total Amount</label>
        <input
          id="totalAmount"
          min="0"
          name="totalAmount"
          placeholder="2000"
          step="0.01"
          type="number"
          value={formData.totalAmount}
          onChange={handleInputChange}
        />
      </div>

      <div className="field-group">
        <label>Members Included</label>
        <div className="member-checklist">
          {members.map((member) => (
            <label className="member-pill" key={member._id}>
              <input
                checked={formData.members.includes(member._id)}
                type="checkbox"
                onChange={() => handleMemberToggle(member._id)}
              />
              <span>{member.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="field-group">
        <div className="panel__header">
          <div>
            <label>Payments Per Member</label>
            <div className="field-help">
              Total paid: Rs. {paymentTotal.toFixed(2)}
            </div>
          </div>
          <button className="button-secondary" type="button" onClick={handleAddPaymentRow}>
            Add Payer
          </button>
        </div>

        <div className="payments-stack">
          {formData.payments.map((payment, index) => (
            <div className="payment-row" key={`${payment.userId}-${index}`}>
              <div className="field-group">
                <label className="sr-only" htmlFor={`payer-${index}`}>
                  Payer
                </label>
                <select
                  id={`payer-${index}`}
                  value={payment.userId}
                  onChange={(event) =>
                    handlePaymentChange(index, "userId", event.target.value)
                  }
                >
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field-group">
                <label className="sr-only" htmlFor={`amount-${index}`}>
                  Amount
                </label>
                <input
                  id={`amount-${index}`}
                  min="0"
                  placeholder="Amount paid"
                  step="0.01"
                  type="number"
                  value={payment.amount}
                  onChange={(event) =>
                    handlePaymentChange(index, "amount", event.target.value)
                  }
                />
              </div>

              {formData.payments.length > 1 ? (
                <button
                  className="button-danger payment-row__remove"
                  type="button"
                  onClick={() => handleRemovePaymentRow(index)}
                >
                  Remove
                </button>
              ) : (
                <div />
              )}
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <button className="button" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving..." : "Add Expense"}
      </button>
    </form>
  );
}

export default AddExpenseForm;
