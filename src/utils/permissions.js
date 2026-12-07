function isStaff(member, staffRoleId) {
  if (!member) return false;
  if (member.permissions.has('Administrator') || member.permissions.has('ManageGuild')) return true;
  return Boolean(staffRoleId && member.roles.cache.has(staffRoleId));
}

module.exports = { isStaff };
