import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import Logo from "@/app/components/Logo";
import { isDevelopment, signIn } from "@/auth";

const ERRORS: Record<string, string> = {
  AccessDenied: "That account doesn't have access. Try another one.",
  CredentialsSignin: "That address isn't in ADMIN_EMAILS.",
};

export default async function SignIn({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <main className="flex items-center justify-center p-5">
      <div className="w-full max-w-[420px] rounded-xl bg-ink p-8 text-white">
        <Logo className="h-8 w-[43px]" />
        <h1 className="mt-6 text-subtitle font-medium">Request desk</h1>
        {error && (
          <p role="alert" className="mt-4 border-l-[3px] border-orange pl-3.5">
            {ERRORS[error] ?? "Sign-in didn't work. Please try again."}
          </p>
        )}
        <form
          className="mt-6"
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/requests" });
          }}
        >
          <button type="submit" className="button-orange w-full">
            Sign in with Google
          </button>
        </form>
        {isDevelopment && (
          <form
            className="mt-6 border-t border-slate pt-6"
            action={async (formData: FormData) => {
              "use server";
              try {
                await signIn("development", { email: formData.get("email"), redirectTo: "/requests" });
              } catch (e) {
                if (e instanceof AuthError) redirect(`/sign-in?error=${e.type}`);
                throw e;
              }
            }}
          >
            <label className="block font-semibold">
              Local development email
              <input
                name="email"
                type="email"
                required
                className="mt-1.5 block h-[50px] w-full rounded-md border border-slate bg-white px-3.5 font-normal text-ink"
              />
            </label>
            <button type="submit" className="button mt-3 w-full bg-white text-ink hover:bg-mist">
              Sign in locally
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
