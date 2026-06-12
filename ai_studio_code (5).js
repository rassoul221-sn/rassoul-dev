// setup-rassouldev.js
const fs = require('fs');
const path = require('path');

// 1. Liste de l'arborescence des répertoires à créer
const dirs = [
  'prisma',
  'src',
  'src/lib',
  'src/components',
  'src/app',
  'src/app/api',
  'src/app/api/auth',
  'src/app/api/auth/[...nextauth]',
  'src/app/api/register',
  'src/app/api/chat',
  'src/app/admin',
  'src/app/classes',
  'src/app/exercices',
  'src/app/examens',
  'src/app/assistant-ia',
  'src/app/dashboard'
];

console.log("📁 Création de l'arborescence des dossiers...");
dirs.forEach(dir => {
  fs.mkdirSync(path.join(process.cwd(), dir), { recursive: true });
});

// 2. Contenu de tous les fichiers de l'application
const files = {
  // CONFIGURATIONS DE BASE
  'package.json': `{
  "name": "rassoul-dev",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "@google/generative-ai": "^0.21.0",
    "@prisma/client": "^5.10.0",
    "bcryptjs": "^2.4.3",
    "next": "^14.1.0",
    "next-auth": "^4.24.6",
    "react": "^18.2.0",
    "react-dom": "^18.2.0"
  },
  "devDependencies": {
    "autoprefixer": "^10.4.18",
    "postcss": "^8.4.35",
    "prisma": "^5.10.0",
    "tailwindcss": "^3.4.1"
  }
}`,

  'tailwind.config.js': `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}`,

  'postcss.config.js': `module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}`,

  '.env.example': `DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="mettez-ici-une-cle-secrete-tres-longue-de-votre-choix"
NEXTAUTH_URL="http://localhost:3000"
GEMINI_API_KEY="votre_cle_api_gemini"
ADMIN_EMAIL="rassouldesign@example.com"`,

  'prisma/schema.prisma': `datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id            Int      @id @default(autoincrement())
  username      String   @unique
  email         String   @unique
  password_hash String
  role          String   @default("USER") // "USER" ou "ADMIN"
  createdAt     DateTime @default(now())
  examResults   ExamResult[]
}

model Classroom {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  lessons     Lesson[]
}

model Lesson {
  id          Int       @id @default(autoincrement())
  classroomId Int
  classroom   Classroom @relation(fields: [classroomId], onDelete: Cascade)
  title       String
  content     String    // Supporte le Markdown/HTML
  order       Int
}

model Exercise {
  id          Int      @id @default(autoincrement())
  title       String
  difficulty  String   // "Débutant", "Intermédiaire", "Avancé"
  instruction String
  solution    String
}

model Exam {
  id          Int      @id @default(autoincrement())
  title       String
  description String
  questions   Question[]
  results     ExamResult[]
}

model Question {
  id          Int      @id @default(autoincrement())
  examId      Int
  exam        Exam     @relation(fields: [examId], onDelete: Cascade)
  text        String
  options     String   // Options au format JSON : '["A", "B", "C"]'
  correct     String   // Option correcte
}

model ExamResult {
  id          Int      @id @default(autoincrement())
  userId      Int
  user        User     @relation(fields: [userId], onDelete: Cascade)
  examId      Int
  exam        Exam     @relation(fields: [examId], onDelete: Cascade)
  score       Int
  createdAt   DateTime @default(now())
}`,

  // LIBRAIRIES ET MIDDLEWARE
  'src/lib/prisma.js': `import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma`,

  'src/middleware.js': `import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(req) {
  const session = await getToken({ req });
  const { pathname } = req.nextUrl;

  const isProtectedRoute = [
    "/dashboard",
    "/classes",
    "/exercices",
    "/examens",
    "/assistant-ia"
  ].some(route => pathname.startsWith(route));

  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL("/connexion", req.url));
  }

  if (pathname.startsWith("/admin")) {
    if (!session || session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/classes/:path*",
    "/exercices/:path*",
    "/examens/:path*",
    "/assistant-ia/:path*",
    "/admin/:path*"
  ]
};`,

  // COMPOSANTS & GLOBALS
  'src/components/Providers.js': `'use client';
import { SessionProvider } from 'next-auth/react';

export function Providers({ children }) {
  return <SessionProvider>{children}</SessionProvider>;
}`,

  'src/app/globals.css': `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #020617;
  color: #f8fafc;
}`,

  'src/app/layout.js': `import { Providers } from "@/components/Providers";
import "./globals.css";

export const metadata = {
  title: "Rassoul_dev - Plateforme d'apprentissage du Code",
  description: "Apprenez le développement web et la programmation gratuitement",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full bg-slate-950 text-slate-50">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}`,

  // PAGE D'ACCUEIL PUBLIC
  'src/app/page.js': `import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between">
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center">
        <div className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
          Rassoul_dev
        </div>
        <div className="space-x-4">
          <Link href="/connexion" className="text-sm font-medium hover:text-cyan-400 transition-colors">
            Se connecter
          </Link>
          <Link href="/inscription" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-sm font-medium rounded-lg transition-colors">
            S'inscrire gratuitement
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 text-center py-20 flex-grow flex flex-col justify-center">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6">
          Maîtrisez le Développement Web avec{" "}
          <span className="bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
            Rassoul_dev
          </span>
        </h1>
        <p className="text-lg text-slate-400 mb-10 max-w-2xl mx-auto">
          Une plateforme moderne et 100% gratuite. Accédez à des salles de cours, des exercices pratiques interactifs, des examens, ainsi qu'un tuteur IA disponible 24h/24.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/inscription" className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 font-semibold rounded-xl shadow-lg transition-all transform hover:scale-105">
            Commencer à apprendre
          </Link>
        </div>
      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} Rassoul_dev. Tous droits réservés. Créé par @rassouldesign.
      </footer>
    </div>
  );
}`,

  // INSCRIPTION
  'src/app/inscription/page.js': `'use client';
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, password }),
    });

    if (res.ok) {
      router.push("/connexion");
    } else {
      const data = await res.json();
      setError(data.message || "Une erreur est survenue");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
          Rejoindre Rassoul_dev
        </h2>
        <p className="mt-2 text-sm text-slate-400">Apprenez à coder gratuitement</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 py-8 px-10 rounded-xl border border-slate-800 shadow-xl">
          {error && <div className="mb-4 bg-red-900/50 border border-red-700 text-red-200 text-sm p-3 rounded">{error}</div>}
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-slate-300">Nom d'utilisateur</label>
              <input type="text" required value={username} onChange={e => setUsername(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300">Mot de passe</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            <button type="submit" className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-600 hover:to-indigo-700 font-semibold rounded-lg text-sm transition-all shadow-md">
              Créer mon compte
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400">
            Déjà inscrit ? <Link href="/connexion" className="text-cyan-400 hover:underline">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
}`,

  // CONNEXION
  'src/app/connexion/page.js': `'use client';
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.ok) {
      router.push("/dashboard");
    } else {
      setError("Identifiants incorrects ou invalides");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <h2 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
          Connexion à Rassoul_dev
        </h2>
        <p className="mt-2 text-sm text-slate-400">Ravi de vous revoir !</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 py-8 px-10 rounded-xl border border-slate-800 shadow-xl">
          {error && <div className="mb-4 bg-red-900/50 border border-red-700 text-red-200 text-sm p-3 rounded">{error}</div>}
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-slate-300">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300">Mot de passe</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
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
}`,

  // TABLEAU DE BORD (PROTEGE)
  'src/app/dashboard/page.js': `'use client';
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export default function Dashboard() {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <nav className="border-b border-slate-900 bg-slate-900/30 px-6 py-4 flex justify-between items-center">
        <div className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-indigo-500 bg-clip-text text-transparent">
          Rassoul_dev
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-300">Bonjour, {session?.user?.name || "Apprenant"} !</span>
          {session?.user?.role === "ADMIN" && (
            <Link href="/admin" className="px-3 py-1.5 bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 rounded-lg text-xs font-semibold">
              Admin Panel
            </Link>
          )}
          <button onClick={() => signOut({ callbackUrl: "/" })} className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs">
            Déconnexion
          </button>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-12 flex-grow w-full">
        <h1 className="text-3xl font-extrabold mb-8">Votre espace d'apprentissage</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Link href="/classes" className="group bg-slate-900 p-6 rounded-xl border border-slate-800 hover:border-cyan-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="text-3xl mb-4">🏫</div>
              <h3 className="text-lg font-bold group-hover:text-cyan-400 transition-colors mb-2">Salles de classes</h3>
              <p className="text-sm text-slate-400">Accédez aux cours par thématique (HTML, JS, React...).</p>
            </div>
            <span className="text-xs text-cyan-400 mt-4 inline-flex items-center">Entrer dans les salles &rarr;</span>
          </Link>

          <Link href="/exercices" className="group bg-slate-900 p-6 rounded-xl border border-slate-800 hover:border-indigo-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="text-3xl mb-4">💻</div>
              <h3 className="text-lg font-bold group-hover:text-indigo-400 transition-colors mb-2">Exercices de Code</h3>
              <p className="text-sm text-slate-400">Résolvez des énigmes de programmation et consultez les corrections.</p>
            </div>
            <span className="text-xs text-indigo-400 mt-4 inline-flex items-center">Pratiquer &rarr;</span>
          </Link>

          <Link href="/examens" className="group bg-slate-900 p-6 rounded-xl border border-slate-800 hover:border-emerald-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="text-3xl mb-4">📝</div>
              <h3 className="text-lg font-bold group-hover:text-emerald-400 transition-colors mb-2">Examens</h3>
              <p className="text-sm text-slate-400">Évaluez vos compétences sur nos examens QCM.</p>
            </div>
            <span className="text-xs text-emerald-400 mt-4 inline-flex items-center">Passer un examen &rarr;</span>
          </Link>

          <Link href="/assistant-ia" className="group bg-slate-900 p-6 rounded-xl border border-slate-800 hover:border-purple-500/50 transition-all shadow-lg flex flex-col justify-between">
            <div>
              <div className="text-3xl mb-4">🤖</div>
              <h3 className="text-lg font-bold group-hover:text-purple-400 transition-colors mb-2">Assistant IA</h3>
              <p className="text-sm text-slate-400">Posez vos questions sur le code au tuteur intelligent Gemini.</p>
            </div>
            <span className="text-xs text-purple-400 mt-4 inline-flex items-center">Discuter avec l'IA &rarr;</span>
          </Link>
        </div>
      </main>
    </div>
  );
}`,

  // COMPOSANT D'ASSISTANT IA
  'src/app/assistant-ia/page.js': `'use client';
import { useState } from "react";
import Link from "next/link";

export default function AssistantIA() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Bonjour ! Je suis l'assistant de Rassoul_dev. Posez-moi vos questions de code !" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "L'assistant IA est temporairement indisponible." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <nav className="border-b border-slate-900 bg-slate-900/30 px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-slate-400 hover:text-slate-200 text-sm">&larr; Retour</Link>
        <span className="font-bold">Assistant IA Gemini</span>
        <div className="w-16"></div>
      </nav>

      <div className="flex-grow max-w-3xl mx-auto w-full p-6 flex flex-col justify-between">
        <div className="flex-grow overflow-y-auto space-y-4 mb-6 pr-2">
          {messages.map((m, idx) => (
            <div key={idx} className={\`p-4 rounded-xl max-w-[85%] \${m.role === 'user' ? 'bg-indigo-600 ml-auto' : 'bg-slate-900 border border-slate-800'}\`}>
              <p className="text-xs font-semibold text-slate-400 mb-1">{m.role === 'user' ? 'Vous' : 'Tuteur IA'}</p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.content}</p>
            </div>
          ))}
          {loading && <div className="p-4 bg-slate-900/50 border border-slate-850 rounded-xl max-w-[80%] text-sm text-slate-400">L'assistant réfléchit...</div>}
        </div>

        <form onSubmit={handleSend} className="flex gap-2">
          <input type="text" value={input} onChange={e => setInput(e.target.value)} placeholder="Posez votre question (HTML, JS, CSS, Python...)" className="flex-grow px-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500" />
          <button type="submit" className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 font-semibold rounded-xl transition-all">
            Envoyer
          </button>
        </form>
      </div>
    </div>
  );
}`,

  // PAGES COMPLEMENTAIRES (MOCK / STATIQUE MAIS ACCESSIBLES)
  'src/app/classes/page.js': `import Link from "next/link";

export default function Classrooms() {
  const classrooms = [
    { id: 1, title: "Débuter avec HTML et CSS", description: "Les bases du web : balisage, mise en page et design responsive." },
    { id: 2, title: "Algorithmique & JavaScript Moderne", description: "Variables, conditions, fonctions et manipulation du DOM." },
    { id: 3, title: "React & Next.js", description: "Construire des applications web dynamiques et modernes." }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <nav className="border-b border-slate-900 bg-slate-900/30 px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-slate-400 hover:text-slate-200 text-sm">&larr; Retour</Link>
        <span className="font-bold">Salles de classes</span>
        <div className="w-16"></div>
      </nav>
      <main className="max-w-4xl mx-auto px-6 py-12 w-full">
        <h1 className="text-3xl font-extrabold mb-8">Salles de cours disponibles</h1>
        <div className="space-y-6">
          {classrooms.map(c => (
            <div key={c.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-md">
              <h3 className="text-xl font-bold text-cyan-400 mb-2">{c.title}</h3>
              <p className="text-slate-400 text-sm mb-4">{c.description}</p>
              <div className="border-t border-slate-800/50 pt-4 flex gap-2">
                <span className="text-xs text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">3 cours disponibles</span>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}`,

  'src/app/exercices/page.js': `'use client';
import { useState } from "react";
import Link from "next/link";

export default function Exercices() {
  const exercices = [
    { id: 1, title: "Variables en JavaScript", difficulty: "Débutant", instruction: "Déclarez une variable nommée 'age' avec pour valeur 25.", solution: "const age = 25;" },
    { id: 2, title: "Fonction fléchée", difficulty: "Intermédiaire", instruction: "Écrivez une fonction fléchée nommée 'double' qui prend un nombre en paramètre et renvoie son double.", solution: "const double = (x) => x * 2;" }
  ];

  const [visibleSolutionId, setVisibleSolutionId] = useState(null);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <nav className="border-b border-slate-900 bg-slate-900/30 px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-slate-400 hover:text-slate-200 text-sm">&larr; Retour</Link>
        <span className="font-bold">Exercices de Code</span>
        <div className="w-16"></div>
      </nav>
      <main className="max-w-4xl mx-auto px-6 py-12 w-full">
        <h1 className="text-3xl font-extrabold mb-8">Exercices pratiques</h1>
        <div className="space-y-6">
          {exercices.map(ex => (
            <div key={ex.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold">{ex.title}</h3>
                <span className="px-2 py-1 bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 rounded text-xs">{ex.difficulty}</span>
              </div>
              <p className="text-slate-300 text-sm mb-4 bg-slate-950 p-4 rounded border border-slate-850 font-mono">{ex.instruction}</p>
              
              <textarea placeholder="Saisissez votre code ici..." rows={4} className="w-full p-3 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              
              <div className="mt-4 flex gap-4">
                <button onClick={() => setVisibleSolutionId(visibleSolutionId === ex.id ? null : ex.id)} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold">
                  {visibleSolutionId === ex.id ? "Masquer la correction" : "Vérifier ma solution"}
                </button>
              </div>

              {visibleSolutionId === ex.id && (
                <div className="mt-4 p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-lg">
                  <p className="text-xs text-emerald-400 font-bold mb-1">Correction recommandée :</p>
                  <pre className="text-sm font-mono text-emerald-300 bg-slate-950/50 p-2 rounded">{ex.solution}</pre>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}`,

  'src/app/examens/page.js': `import Link from "next/link";

export default function Exams() {
  const exams = [
    { id: 1, title: "QCM : Fondations du Web", description: "Validez vos connaissances théoriques sur HTML, CSS et le réseau." }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <nav className="border-b border-slate-900 bg-slate-900/30 px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-slate-400 hover:text-slate-200 text-sm">&larr; Retour</Link>
        <span className="font-bold">Examens de passage</span>
        <div className="w-16"></div>
      </nav>
      <main className="max-w-4xl mx-auto px-6 py-12 w-full">
        <h1 className="text-3xl font-extrabold mb-8">Examens théoriques</h1>
        <div className="space-y-6">
          {exams.map(ex => (
            <div key={ex.id} className="bg-slate-900 p-6 rounded-xl border border-slate-800">
              <h3 className="text-xl font-bold mb-2">{ex.title}</h3>
              <p className="text-slate-400 text-sm mb-4">{ex.description}</p>
              <button className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 font-semibold rounded-lg text-xs transition-colors">
                Commencer l'examen
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}`,

  // PAGE ADMINISTRATION
  'src/app/admin/page.js': `import Link from "next/link";

export default function Admin() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 flex flex-col">
      <nav className="border-b border-slate-900 bg-slate-900/30 px-6 py-4 flex justify-between items-center">
        <Link href="/dashboard" className="text-slate-400 hover:text-slate-200 text-sm">&larr; Retour</Link>
        <span className="font-bold text-rose-400">Espace Administration</span>
        <div className="w-16"></div>
      </nav>
      <main className="max-w-4xl mx-auto px-6 py-12 w-full">
        <h1 className="text-3xl font-extrabold mb-8 text-rose-400">Tableau de bord de gestion @rassouldesign</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
            <h3 className="text-sm text-slate-400">Total apprenants</h3>
            <p className="text-4xl font-extrabold text-cyan-400 mt-2">128</p>
          </div>
          <div className="bg-slate-900 p-6 rounded-xl border border-slate-800">
            <h3 className="text-sm text-slate-400">Exercices terminés</h3>
            <p className="text-4xl font-extrabold text-indigo-400 mt-2">1 423</p>
          </div>
        </div>
        <p className="text-sm text-slate-500 italic">La modification de la base de données SQLite en direct via cette page nécessite une intégration complète du modèle de gestion CRUD.</p>
      </main>
    </div>
  );
}`,

  // ROUTE API : AUTH [NEXTAUTH]
  'src/app/api/auth/[...nextauth]/route.js': `import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Mot de passe", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user) return null;

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password_hash);
        if (!isPasswordValid) return null;

        return {
          id: user.id.toString(),
          name: user.username,
          email: user.email,
          role: user.role
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    }
  },
  pages: {
    signIn: "/connexion"
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET || "some-super-long-default-secret-string-12345"
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };`,

  // ROUTE API : ENREGISTREMENT
  'src/app/api/register/route.js': `import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { username, email, password } = await req.json();

    if (!username || !email || !password) {
      return NextResponse.json({ message: "Champs requis manquants" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json({ message: "Cet email est déjà utilisé" }, { status: 400 });
    }

    const password_hash = await bcrypt.hash(password, 10);

    // Si l'email correspond à l'email admin
    const isAdmin = email === process.env.ADMIN_EMAIL;

    const user = await prisma.user.create({
      data: {
        username,
        email,
        password_hash,
        role: isAdmin ? "ADMIN" : "USER"
      }
    });

    return NextResponse.json({ message: "Utilisateur créé avec succès" }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: "Erreur interne du serveur" }, { status: 500 });
  }
}`,

  // ROUTE API : CHAT (GEMINI)
  'src/app/api/chat/route.js': `import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { prompt } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ reply: "Clef API Gemini non configurée dans le fichier d'environnement." }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Configuration du modèle avec instructions système
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: "Tu es le tuteur d'apprentissage de Rassoul_dev. Tu as un ton bienveillant, clair et axé exclusivement sur le code et le développement web. Donne des explications concises avec des blocs de code si utile. Refuse de répondre aux questions non liées au développement.",
    });

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return NextResponse.json({ reply: text });
  } catch (error) {
    return NextResponse.json({ reply: "Une erreur est survenue lors du contact avec l'API Gemini." }, { status: 500 });
  }
}`
};

// 3. Écriture physique de chaque fichier
console.log("📝 Écriture des fichiers de code...");
Object.entries(files).forEach(([filepath, content]) => {
  fs.writeFileSync(path.join(process.cwd(), filepath), content, 'utf8');
  console.log(` ✅ Fichier créé : \${filepath}`);
});

console.log("\\n🎉 Rassoul_dev est prêt ! Suivez maintenant la procédure d'installation.");