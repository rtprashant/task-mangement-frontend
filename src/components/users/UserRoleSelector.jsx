export function UserRoleSelector({ roles, selectedRoles, onChange }) {
  if (!roles.length) {
    return <p className="text-sm text-muted">No roles available. Create roles first.</p>;
  }

  return (
    <div className="space-y-2">
      {roles.map((role) => (
        <label key={role.id} className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={selectedRoles.includes(role.name)}
            onChange={(event) => {
              onChange(
                event.target.checked
                  ? [...selectedRoles, role.name]
                  : selectedRoles.filter((name) => name !== role.name)
              );
            }}
          />
          <span className="font-medium text-ink">{role.name}</span>
          {role.description ? (
            <span className="text-muted">— {role.description}</span>
          ) : null}
        </label>
      ))}
    </div>
  );
}
