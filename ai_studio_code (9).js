'use client';
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Connexion via l'identifiant (username) et mot de passe
    const res = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    if (res?.ok) {
      router.push("/dashboard");
    } else {
      setError("Nom d'utilisateur ou mot de passe incorrect");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
          Connexion à Rassoul_dev
        </h2>
        <p className="mt-2 text-sm text-slate-400">Entrez vos identifiants pour continuer</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 py-8 px-10 rounded-xl border border-slate-800 shadow-xl">
          {error && <div className="mb-4 bg-red-900/50 border border-red-700 text-red-200 text-sm p-3 rounded">{error}</div>}
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-slate-300">Nom d'utilisateur</label>
              <input 
                type="text" 
                required 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
                className="mt-1 block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
                placeholder="Ex: rassouldesign"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300">Mot de passe</label>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="mt-1 block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" 
              />
            </div>
            <button type="submit" className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 font-semibold rounded-lg text-sm transition-all shadow-md">
              Se connecter
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            Nouveau ici ? <Link href="/inscription" className="text-cyan-400 hover:underline">Créer un compte</Link>
          </p>
        </div>
      </div>
    </div>
  );
}