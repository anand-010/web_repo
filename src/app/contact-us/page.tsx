import { Suspense } from "react";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { address, email, mapUrl, whatsapp } from "@/data/navigation";
import Enquiry from "@/components/Enquiry";
export const metadata = { title: "Contact Us" };

export default function Contact() {
  return (
    <main className="wrap section contact">
      <div>
        <span className="eyebrow">Contact us</span>
        <h1>Let’s talk.</h1>
        <p className="intro">
          Our Bengaluru team can help you plan a system, choose a finish or arrange product support.
        </p>
        <a href={"mailto:" + email}>
          <Mail />
          {email}
        </a>
        <a href={whatsapp} target="_blank" rel="noreferrer">
          <MessageCircle />
          Chat on WhatsApp
        </a>
        <a href={mapUrl} target="_blank" rel="noreferrer">
          <MapPin />
          {address}
        </a>
      </div>
      <Suspense fallback={<p>Loading enquiry form…</p>}>
        <Enquiry />
      </Suspense>
    </main>
  );
}
