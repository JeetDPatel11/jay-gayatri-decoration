import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

export const metadata = { title: "Admin login" };

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-md border border-gold/30 bg-white px-6 py-10">
      <h1 className="font-serif text-4xl text-maroon">Admin login</h1>
      <p className="mt-2 text-sm text-muted">
        Use the username and password from your <code>.env</code> file.
      </p>
      <div className="mt-8">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
