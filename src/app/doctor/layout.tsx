import Navbar from "@/components/Navbar";

export default function DoctorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div>
      <Navbar />
      <main className="container mt-4">
        {children}
      </main>
    </div>
  );
}
