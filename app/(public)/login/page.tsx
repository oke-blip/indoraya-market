"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuthStore } from "@/lib/stores/authStore";

export default function LoginPage() {
  const router = useRouter();
  const loginAsB2C = useAuthStore((s) => s.loginAsB2C);
  const loginAsB2B = useAuthStore((s) => s.loginAsB2B);

  return (
    <section className="mx-auto max-w-lg">
      <Card title="Mock Login">
        <div className="mt-4 grid gap-3">
          <Button
            variant="primary"
            onClick={() => {
              loginAsB2C();
              router.push("/");
            }}
          >
            Login as B2C
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              loginAsB2B();
              router.push("/b2b/dashboard");
            }}
          >
            Login as B2B
          </Button>
        </div>
      </Card>
    </section>
  );
}
