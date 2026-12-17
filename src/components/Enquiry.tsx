"use client";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { email } from "@/data/navigation";

export default function Enquiry() {
  const product = useSearchParams().get("product") ?? "";
  return (
    <form
      className="enquiry"
      onSubmit={(event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const subject = encodeURIComponent(String(fields.get("subject")).replace(/[\r\n]/g, " "));
        const body = encodeURIComponent(
          fields.get("message") + "\n\n" + fields.get("name") + "\n" + fields.get("email"),
        );
        window.location.href = "mailto:" + email + "?subject=" + subject + "&body=" + body;
      }}
    >
      <label>
        Your name
        <input name="name" autoComplete="name" required maxLength={100} />
      </label>
      <label>
        Email address
        <input name="email" type="email" autoComplete="email" required maxLength={254} />
      </label>
      <label>
        Subject
        <input
          key={product}
          name="subject"
          required
          maxLength={140}
          defaultValue={product ? "Enquiry about " + product : ""}
        />
      </label>
      <label>
        Project details
        <textarea
          name="message"
          rows={4}
          required
          maxLength={1100}
          placeholder="Tell us about your space and what you’d like to control."
        />
      </label>
      <p>Review and send your enquiry in your email app.</p>
      <button className="button">
        Open email draft <ArrowUpRight size={18} />
      </button>
    </form>
  );
}
