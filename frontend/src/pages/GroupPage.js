import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import AddExpenseForm from "../components/AddExpenseForm";
import BalanceSummary from "../components/BalanceSummary";
import ErrorState from "../components/ErrorState";
import ExpenseList from "../components/ExpenseList";
import LoadingState from "../components/LoadingState";
import { createExpense, fetchExpensesByGroup } from "../services/expenseService";
import { fetchGroupDetails } from "../services/groupService";

function GroupPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [group, setGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadGroup = async () => {
      try {
        const [groupData, expensesData] = await Promise.all([
          fetchGroupDetails(id),
          fetchExpensesByGroup(id)
        ]);

        setGroup(groupData.group);
        setExpenses(expensesData.expenses || []);
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
          return;
        }

        setError(
          requestError.response?.data?.message ||
            "Could not load this group right now."
        );
      } finally {
        setIsLoading(false);
      }
    };

    loadGroup();
  }, [id, navigate]);

  const handleSubmit = async (payload) => {
    setFormError("");
    setIsSubmitting(true);

    try {
      const data = await createExpense(payload);
      setExpenses((current) => [data.expense, ...current]);
      return true;
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.message ||
          "Could not add the expense. Please try again."
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading group..." />;
  }

  if (error) {
    return (
      <ErrorState linkText="Back to Dashboard" linkTo="/dashboard" message={error} />
    );
  }

  return (
    <section className="page">
      <Link className="section-link" to="/dashboard">
        Back to Dashboard
      </Link>

      <div className="page-heading">
        <h1>{group?.groupName}</h1>
        <p>
          Created by {group?.createdBy?.name} on{" "}
          {new Date(group?.createdAt).toLocaleDateString()}
        </p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card__label">Members</div>
          <div className="stat-card__value">{group?.members.length || 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Expenses</div>
          <div className="stat-card__value">{expenses.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Total spent</div>
          <div className="stat-card__value">
            Rs.{" "}
            {expenses
              .reduce((sum, expense) => sum + Number(expense.totalAmount || 0), 0)
              .toFixed(2)}
          </div>
        </div>
      </div>

      <div className="grid grid--two">
        <article className="panel">
          <div className="panel__header">
            <div>
              <h2>Add Expense</h2>
              <p className="panel__subtext">
                Split an amount across selected members and multiple payers.
              </p>
            </div>
          </div>

          <AddExpenseForm
            error={formError}
            groupId={id}
            isSubmitting={isSubmitting}
            members={group?.members || []}
            onSubmit={handleSubmit}
          />
        </article>

        <article className="panel">
          <div className="panel__header">
            <div>
              <h2>Balance Summary</h2>
              <p className="panel__subtext">
                Current net balances and simplified suggested settlements.
              </p>
            </div>
          </div>

          <BalanceSummary expenses={expenses} members={group?.members || []} />
        </article>
      </div>

      <div className="grid grid--two">
        <article className="panel">
          <div className="panel__header">
            <div>
              <h2>Members</h2>
              <p className="panel__subtext">Everyone included in this group.</p>
            </div>
          </div>

          <div className="group-list">
            {group?.members.map((member) => (
              <div className="group-card" key={member._id}>
                <strong>{member.name}</strong>
                <span className="group-card__meta">{member.email}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel">
          <div className="panel__header">
            <div>
              <h2>Expenses</h2>
              <p className="panel__subtext">
                Full expense history for this group.
              </p>
            </div>
          </div>

          <ExpenseList expenses={expenses} />
        </article>
      </div>
    </section>
  );
}

export default GroupPage;
