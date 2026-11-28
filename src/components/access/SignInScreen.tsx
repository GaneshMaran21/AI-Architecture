import { ArchitectureArtwork } from "@/components/home/ArchitectureArtwork";
import { LockKeyhole, Network } from "lucide-react";
import { CredentialRequestForm } from "./CredentialRequestForm";
import { SignInForm } from "./SignInForm";

export function SignInScreen({ admin = false }: { admin?: boolean }) {
  return (
    <main className="access-screen">
      <div className="access-screen-shell">
        <div className="access-art">
          <ArchitectureArtwork />
          <div className="access-art-grid" aria-hidden="true" />
          <div className="access-art-brand">
            <Network className="size-5 text-sky-300" aria-hidden="true" />
            Enterprise AI
          </div>
          <div className="access-art-title">
            <p className="text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
              Enterprise AI<br />Architectures
            </p>
            <p className="mt-3 hidden text-sm text-slate-300 md:block">
              MCP · RAG · Text-to-SQL · Hybrid
            </p>
          </div>
        </div>

        <div className="access-panel">
          <div className="mx-auto w-full max-w-[22rem]">
            <p className="mb-5 text-sm font-semibold text-sky-200 md:hidden">
              Enterprise AI Architectures
            </p>
            <div className="mb-6 flex size-11 items-center justify-center rounded-xl border border-sky-300/20 bg-sky-300/10 text-sky-200">
              <LockKeyhole className="size-5" aria-hidden="true" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-white">
              {admin ? "Admin sign in" : "Client sign in"}
            </h1>
            <p className="mb-7 mt-3 text-sm leading-relaxed text-slate-300">
              {admin
                ? "Sign in to issue and manage access passes."
                : "Use your generated viewer username and the access code issued with it."}
            </p>
            <SignInForm admin={admin} />
            {!admin && <CredentialRequestForm />}
          </div>
        </div>
      </div>
    </main>
  );
}
