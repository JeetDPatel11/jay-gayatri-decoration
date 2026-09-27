import { EnquiryInbox } from "@/components/enquiry-inbox";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Enquiries" };

export default async function EnquiriesPage() {
  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="font-serif text-4xl text-maroon">Enquiries</h1>
      <p className="mt-1 text-sm text-muted">Messages sent from the public enquiry form.</p>
      <div className="mt-8">
        <EnquiryInbox
          enquiries={enquiries.map((item) => ({
            ...item,
            createdAt: item.createdAt.toISOString(),
          }))}
        />
      </div>
    </div>
  );
}
