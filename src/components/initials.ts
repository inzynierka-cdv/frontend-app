export function initials(email: string) {
  const parts = email.split("@")[0].split(/[._-]+/).filter(Boolean);
  const [first = "", second = ""] = parts;
  const letters = second ? first[0] + second[0] : first.slice(0, 2);
  return letters ? letters.toUpperCase() : "?";
}
