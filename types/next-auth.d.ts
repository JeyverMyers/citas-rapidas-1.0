import { DefaultSession } from "next-auth";
import { Rol } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      rol: Rol;
      barberiaId: string | null;
      barberiaSlug: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    id: string;
    rol: Rol;
    barberiaId: string | null;
    barberiaSlug?: string | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    rol: Rol;
    barberiaId: string | null;
    barberiaSlug: string | null;
  }
}
