"use client";

import { useState } from "react";
import { Send, Loader2 } from "lucide-react";

type Props = {
  accessKey: string;
  subject: string;
  successMessage: string;
  errorMessage: string;
};

// Sends messages through Web3Forms (https://web3forms.com). The access key and
// texts come from the "Contact page" global in the admin.
export default function ContactForm({ accessKey, subject, successMessage, errorMessage }: Props) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.id]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus("idle");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: formData.name,
          email: formData.email,
          message: formData.message,
          subject,
          from_name: "bkglamm website",
          replyto: formData.email,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSubmitStatus("success");
        setFormData({ name: "", email: "", message: "" });
      } else {
        console.error("Web3Forms error:", result);
        setSubmitStatus("error");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Name Field */}
      <div>
        <label htmlFor="name" className="block font-body font-medium text-text mb-2">
          Name <span className="text-gold">*</span>
        </label>
        <input
          type="text"
          id="name"
          value={formData.name}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all"
          placeholder="Your name"
        />
      </div>

      {/* Email Field */}
      <div>
        <label htmlFor="email" className="block font-body font-medium text-text mb-2">
          Email <span className="text-gold">*</span>
        </label>
        <input
          type="email"
          id="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all"
          placeholder="your@email.com"
        />
      </div>

      {/* Message Field */}
      <div>
        <label htmlFor="message" className="block font-body font-medium text-text mb-2">
          Message <span className="text-gold">*</span>
        </label>
        <textarea
          id="message"
          value={formData.message}
          onChange={handleChange}
          required
          rows={5}
          className="w-full px-4 py-3 bg-surface-alt border border-border rounded-lg text-text placeholder:text-text-faint focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all resize-none"
          placeholder="How can we help you?"
        />
      </div>

      {/* Status Messages */}
      {submitStatus === "success" && (
        <div className="bg-green-950/40 border border-green-800 text-green-300 px-4 py-3 rounded-lg">
          {successMessage}
        </div>
      )}
      {submitStatus === "error" && (
        <div className="bg-red-950/40 border border-red-800 text-red-300 px-4 py-3 rounded-lg">
          {errorMessage}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full flex items-center justify-center gap-2 bg-brown hover:bg-brown-dark text-bg font-body font-medium py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            Send Message
          </>
        )}
      </button>
    </form>
  );
}
