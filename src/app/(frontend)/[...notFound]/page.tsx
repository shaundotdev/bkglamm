import { notFound } from "next/navigation";

// Any URL that matches no other page shows the site's 404 (./not-found.tsx),
// inside the site layout with the navbar and footer.
export default function CatchAll() {
  notFound();
}
