import { Suspense } from "react";
import RegisterForm from "@/features/auth/components/RegisterForm";

export default function Page() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}