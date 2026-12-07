import AdminGetAllLandlord from "@/components/landloard/adminGetAllLandloard";

export const metadata = {
  title: "Landlord Management | Admin Dashboard",
  description:
    "Review landlord applications, inspect verification status, and manage approved landlords.",
};

export default function AllLandloard() {
  return (
    <div className="p-4 sm:p-6 lg:p-7 max-w-[1400px] mx-auto">
      <AdminGetAllLandlord />
    </div>
  );
}
