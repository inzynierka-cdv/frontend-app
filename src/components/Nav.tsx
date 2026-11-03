import Link from "next/link";

const links = [
  { href: "/", label: "Start" },
  { href: "/login", label: "Logowanie" },
  { href: "/register", label: "Rejestracja" },
  { href: "/onboarding/company", label: "Dodaj firmę" },
  { href: "/onboarding/preferences", label: "Preferencje" },
  { href: "/calls", label: "Nabory" },
  { href: "/shortlist", label: "Shortlista" },
];

export default function Nav() {
  return (
    <nav className="flex gap-4 border-b p-4">
      {links.map((link) => (
        <Link key={link.href} href={link.href} className="hover:underline">
          {link.label}
        </Link>
      ))}
    </nav>
  );
}