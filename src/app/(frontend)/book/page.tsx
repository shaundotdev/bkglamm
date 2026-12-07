import type { Metadata } from "next";
import BookingSection from "@/components/sections/BookingSection";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Book an appointment",
  description: "Choose a service from the bkglamm price list and book a time.",
};

export default function BookPage() {
  return (
    <main className="min-h-screen">
      <BookingSection standalone />
    </main>
  );
}
