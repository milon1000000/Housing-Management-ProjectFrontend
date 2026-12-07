import SingleLandlord from "@/components/landloard/singleLandloard";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function SingleLandlordPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#141D18] py-6 sm:py-8">
      <SingleLandlord id={id} />
    </div>
  );
}
