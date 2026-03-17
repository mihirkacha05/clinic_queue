"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/api";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const user = getUser();
    if (!user) {
      router.push("/login");
    } else {
      
      switch (user.role) {
        case "admin":
          router.push("/admin");
          break;
        case "receptionist":
          router.push("/receptionist");
          break;
        case "doctor":
          router.push("/doctor");
          break;
        case "patient":
          router.push("/patient");
          break;
        default:
          router.push("/login");
      }
    }
  }, [router]);

  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
}
