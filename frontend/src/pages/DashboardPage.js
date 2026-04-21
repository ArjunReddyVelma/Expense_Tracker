import { useEffect, useState } from "react";
import ErrorState from "../components/ErrorState";
import GroupList from "../components/GroupList";
import LoadingState from "../components/LoadingState";
import { fetchCurrentUser } from "../services/authService";
import { createGroup, fetchGroups } from "../services/groupService";

function DashboardPage() {
  const [user, setUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnauthorized, setIsUnauthorized] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formData, setFormData] = useState({
    groupName: "",
    memberIds: ""
  });
  const [formError, setFormError] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [userData, groupsData] = await Promise.all([
          fetchCurrentUser(),
          fetchGroups()
        ]);

        setUser(userData.user);
        setGroups(groupsData.groups);
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          localStorage.removeItem("token");
          setIsUnauthorized(true);
        } else {
          setPageError(
            requestError.response?.data?.message ||
              "Could not load your groups right now."
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  };

  const handleCreateGroup = async (event) => {
    event.preventDefault();
    setFormError("");
    setIsCreating(true);

    try {
      const memberIds = formData.memberIds
        .split(",")
        .map((memberId) => memberId.trim())
        .filter(Boolean);

      const data = await createGroup({
        groupName: formData.groupName,
        memberIds
      });

      setGroups((current) => [data.group, ...current]);
      setFormData({
        groupName: "",
        memberIds: ""
      });
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.message ||
          "Could not create the group. Please try again."
      );
    } finally {
      setIsCreating(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading your dashboard..." />;
  }

  if (isUnauthorized) {
    return <ErrorState linkText="Go to login" linkTo="/login" message="Your session has expired. Please log in again." />;
  }

  return (
    <section className="page">
      <div className="page-heading">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.name}. Create a new group or jump into an existing one.</p>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card__label">Your groups</div>
          <div className="stat-card__value">{groups.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Total members across groups</div>
          <div className="stat-card__value">
            {groups.reduce((sum, group) => sum + group.members.length, 0)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card__label">Status</div>
          <div className="stat-card__value">Active</div>
        </div>
      </div>

      {pageError ? <p className="error-text">{pageError}</p> : null}

      <div className="grid grid--two">
        <article className="panel">
          <div className="panel__header">
            <div>
              <h2>Create New Group</h2>
              <p className="panel__subtext">
                Add a group name and optional member user IDs separated by commas.
              </p>
            </div>
          </div>

          <form className="form-grid" onSubmit={handleCreateGroup}>
            <div className="field-group">
              <label htmlFor="groupName">Group Name</label>
              <input
                id="groupName"
                name="groupName"
                placeholder="Goa Trip"
                type="text"
                value={formData.groupName}
                onChange={handleChange}
              />
            </div>

            <div className="field-group">
              <label htmlFor="memberIds">Member User IDs</label>
              <textarea
                id="memberIds"
                name="memberIds"
                placeholder="userId1, userId2"
                rows="4"
                value={formData.memberIds}
                onChange={handleChange}
              />
              <span className="field-help">
                Leave blank to create the group with yourself only.
              </span>
            </div>

            {formError ? <p className="error-text">{formError}</p> : null}

            <button className="button" disabled={isCreating} type="submit">
              {isCreating ? "Creating..." : "Create Group"}
            </button>
          </form>
        </article>

        <article className="panel">
          <div className="panel__header">
            <div>
              <h2>Your Groups</h2>
              <p className="panel__subtext">
                Open a group to add expenses and view balances.
              </p>
            </div>
          </div>
          <GroupList groups={groups} />
        </article>
      </div>
    </section>
  );
}

export default DashboardPage;
