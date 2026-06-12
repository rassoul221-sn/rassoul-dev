// middleware.js (Exemple simplifié)
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export async function middleware(req) {
  const session = await getToken({ req });
  const { pathname } = req.nextUrl;

  // Définir les routes qui nécessitent d'être connecté
  const isProtectedRoute = ["/dashboard", "/classes", "/exercices", "/examens", "/assistant-ia"].some(route => 
    pathname.startsWith(route)
  );

  // Rediriger vers la connexion si l'utilisateur non connecté tente d'accéder à une page protégée
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL("/connexion", req.url));
  }

  // Protection de la page admin
  if (pathname.startsWith("/admin")) {
    if (!session || session.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}