import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { username, email, password } = await req.json();

    if (!username || !email || !password) {
      return NextResponse.json({ message: "Champs requis manquants" }, { status: 400 });
    }

    // Vérifier si le nom d'utilisateur existe déjà
    const existingUserByUsername = await prisma.user.findUnique({
      where: { username }
    });

    if (existingUserByUsername) {
      return NextResponse.json({ message: "Ce nom d'utilisateur est déjà pris" }, { status: 400 });
    }

    // Vérifier si l'email existe déjà
    const existingUserByEmail = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUserByEmail) {
      return NextResponse.json({ message: "Cet email est déjà utilisé" }, { status: 400 });
    }

    const password_hash = await bcrypt.hash(password, 10);

    // Attribution automatique du rôle ADMIN si le nom d'utilisateur est "rassouldesign"
    const isAdmin = username.toLowerCase() === "rassouldesign";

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
}