export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const validPassword = value =>
  typeof value === "string" && value.length >= 8 && Buffer.byteLength(value) <= 72;

export const publicUser = user => ({
  id: user.id, name: user.name, email: user.email, role: user.role ?? "User"
});
