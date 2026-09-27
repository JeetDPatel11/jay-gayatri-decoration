import { EnquiryForm } from "@/components/enquiry-form";

export const metadata = { title: "Enquiry" };

export default function EnquiryPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-gold-deep">Plan with us</p>
      <h1 className="mt-2 font-serif text-5xl text-maroon">Enquiry</h1>
      <p className="mt-4 text-muted">
        Tell us about the function. We read every message in the admin inbox and reply by phone or
        WhatsApp.
      </p>
      <div className="mt-10 border border-gold/30 bg-white px-6 py-8">
        <EnquiryForm />
      </div>
    </div>
  );
}
