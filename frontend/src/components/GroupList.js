import { Link } from "react-router-dom";

function GroupList({ groups }) {
  if (!groups.length) {
    return (
      <div className="empty-state">
        <h3>No groups yet</h3>
        <p className="muted">
          Create your first group to start tracking shared expenses.
        </p>
      </div>
    );
  }

  return (
    <div className="group-list">
      {groups.map((group) => (
        <Link className="group-card" key={group._id} to={`/groups/${group._id}`}>
          <strong>{group.groupName}</strong>
          <span className="group-card__meta">
            {group.members.length} members
          </span>
          <span className="group-card__meta">
            Created by {group.createdBy?.name || "Unknown"}
          </span>
        </Link>
      ))}
    </div>
  );
}

export default GroupList;
