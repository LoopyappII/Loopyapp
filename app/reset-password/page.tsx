"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { NavbarLogo } from "@/components/LoopyLogo";
import { fadeInUp, scaleIn } from "@/lib/motion";

export default function ResetPasswordPage() {
  const router = useRouter();

  // El link del email deja el token de recuperación en la URL; supabase-js
  // lo detecta solo y abre una sesión temporal, avisando con el evento
  // PASSWORD_RECOVERY. Hasta que eso pase (o confirmemos que ya hay sesión),
  // no sabemos si el link es válido.
  const [checking, setChecking] = useState(true);
  const [validLink, setValidLink] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setValidLink(true);
        setChecking(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setValidLink(true);
      }
      setChecking(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setDone(true);
    setTimeout(() => router.push("/dashboard"), 2000);
  }

  return (
    <main className="relative min-h-screen flex flex-col">
      <header className="flex items-center justify-between px-6 py-5 max-w-5xl mx-auto w-full">
        <Link href="/">
          <NavbarLogo size={32} dark />
        </Link>
      </header>

      <section className="flex-1 flex items-center justify-center px-6 py-10">
        {checking ? (
          <p className="text-loopy-700">Verificando el link...</p>
        ) : done ? (
          <motion.div
            initial="hidden"
            animate="show"
            variants={scaleIn}
            className="w-full max-w-sm bg-white rounded-2xl shadow-card border border-loopy-100 p-8 text-center"
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
              className="mx-auto mb-4 w-14 h-14 rounded-full bg-bridge/10 flex items-center justify-center"
            >
              <CheckCircle2 className="text-bridge" size={30} />
            </motion.div>
            <h1 className="text-xl font-bold text-loopy-900 mb-2">
              ¡Contraseña actualizada!
            </h1>
            <p className="text-loopy-700">Ya puedes seguir usando Loopy.</p>
          </motion.div>
        ) : !validLink ? (
          <motion.div
            initial="hidden"
            animate="show"
            variants={scaleIn}
            className="w-full max-w-sm bg-white rounded-2xl shadow-card border border-loopy-100 p-8 text-center"
          >
            <h1 className="text-xl font-bold text-loopy-900 mb-2">
              Este link ya no es válido
            </h1>
            <p className="text-loopy-700">
              Puede que haya caducado o que ya se haya usado. Pide uno nuevo.
            </p>
            <Link
              href="/forgot-password"
              className="text-bridge font-medium mt-4 inline-block"
            >
              Pedir un link nuevo
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial="hidden"
            animate="show"
            variants={fadeInUp}
            className="w-full max-w-sm"
          >
            <div className="flex flex-col items-center mb-6">
              <span className="mb-3 px-4 py-1 rounded-full text-xs font-semibold tracking-wide uppercase bg-bridge/10 text-loopy-700 border border-bridge/30 shadow-badge">
                Nueva contraseña
              </span>
              <h1 className="text-2xl font-extrabold text-loopy-900 text-center">
                Elige tu nueva contraseña
              </h1>
            </div>

            <form
              onSubmit={handleSubmit}
              className="w-full bg-white rounded-2xl shadow-card border border-loopy-100 p-8"
            >
              <label className="block text-sm font-medium text-loopy-900 mb-1">
                Contraseña nueva
              </label>
              <input
                type="password"
                minLength={6}
                className="w-full mb-4 px-3 py-2 rounded-lg border border-loopy-50 focus:outline-none focus:ring-2 focus:ring-bridge/60"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <label className="block text-sm font-medium text-loopy-900 mb-1">
                Repetir contraseña
              </label>
              <input
                type="password"
                minLength={6}
                className="w-full mb-6 px-3 py-2 rounded-lg border border-loopy-50 focus:outline-none focus:ring-2 focus:ring-bridge/60"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {error && <p className="text-red-600 text-sm mb-4">{error}</p>}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-full bg-gradient-to-r from-loopy-700 via-bridge to-glow-500 text-white font-semibold shadow-cta hover:shadow-cta-hover disabled:opacity-60"
              >
                {loading ? "Guardando..." : "Guardar contraseña"}
              </motion.button>
            </form>
          </motion.div>
        )}
      </section>
    </main>
  );
}
