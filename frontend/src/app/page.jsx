import { redirect } from "next/navigation";

// The landing page is preserved in components/home/landing-page.jsx for later.
export default function HomePage() {
  redirect("/login");
}
