import Navbar from "@/components/Navbar";

export default function ReceptionistLayout({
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
