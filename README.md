# BarberFlow

SaaS multi-tenant white-label de citas para barberías. Next.js 14, Prisma, MySQL 8, NextAuth.

## Requisitos

- Node.js 18+
- MySQL 8.0 local
- Crear la base: `CREATE DATABASE barberflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`

## Arranque

```bash
cd barberflow
cp .env.example .env
# Edita DATABASE_URL con tu usuario/clave MySQL

npm install
npx prisma db push
npx prisma db seed
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Cuentas demo (seed)

- Barbería: [http://localhost:3000/c/el-vikingo](http://localhost:3000/c/el-vikingo)
- Admin: `admin@vikingo.com` / `123456`
- Super admin: `super@barberflow.com` / `123456`

## Variables

Ver `.env.example`: `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.
