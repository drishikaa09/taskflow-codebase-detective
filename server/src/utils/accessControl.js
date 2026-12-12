export function isAdmin(user) {
  return user?.role === "admin";
}

export function isProjectOwner(user, project) {
  if (!project || !project.owner) return false;
  const ownerId = project.owner._id || project.owner;
  return ownerId.equals(user._id);
}

export function hasProjectAccess(user, project) {
  if (isAdmin(user)) return true;
  if (!project) return false;
  if (isProjectOwner(user, project)) return true;
  return (project.members || []).some((member) => {
    const memberId = member._id || member;
    return memberId.equals(user._id);
  });
}
