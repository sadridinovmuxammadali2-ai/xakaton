import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-28 text-center">
      <p className="gradient-text text-8xl font-extrabold tracking-tight">404</p>
      <h1 className="mt-4 text-2xl font-extrabold">Bu sahifa topilmadi</h1>
      <p className="mt-2 text-muted">Ehtimol, manzil o'zgargan yoki xato yozilgan. Keling, bosh sahifaga qaytamiz.</p>
      <Link href="/" className="btn btn-primary mt-8">
        <ArrowLeft className="size-4" /> Bosh sahifa
      </Link>
    </div>
  );
}
