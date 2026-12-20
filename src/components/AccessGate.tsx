"use client";

import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { Footer } from "./Footer";

export function AccessGate() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Incorrect access code.");
        setLoading(false);
        return;
      }
      window.location.reload();
    } catch {
      setError("Could not verify code. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-dvh bg-[#231F20] text-[#FFF1E6] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[390px] rounded-2xl bg-[#3B2F2A] border border-[#5a4840] p-6 shadow-xl">
        <div className="w-11 h-11 rounded-full bg-[#FC8019] text-[#231F20] flex items-center justify-center mb-4">
          <Lock className="w-5 h-5" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-bold text-white">Campus Lane Prototype</h1>
        <p className="mt-1.5 text-sm text-[#e8ddd5]">
          This preview is unlisted for Swiggy Food for Thought 2.0 review. Enter
          the access code to continue.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div>
            <label
              htmlFor="access-code-input"
              className="block text-xs font-medium text-[#FFF1E6] mb-1.5"
            >
              Access code
            </label>
            <input
              id="access-code-input"
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter code"
              required
              className="w-full min-h-[44px] rounded-xl bg-[#231F20] border border-[#6e5a50] px-3.5 text-sm text-white placeholder:text-[#a89b93]"
            />
          </div>
          {error ? (
            <p role="alert" className="text-xs text-[#ffb085]">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[44px] rounded-xl bg-[#FC8019] text-[#231F20] font-semibold text-sm hover:bg-[#ff943b] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Checking…" : "Unlock prototype"}
          </button>
        </form>
      </div>
      <div className="w-full max-w-[390px] mt-4 rounded-xl overflow-hidden">
        <Footer dark />
      </div>
    </div>
  );
}
