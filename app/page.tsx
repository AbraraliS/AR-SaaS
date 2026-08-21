import Link from "next/link";
export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">AR Menu SaaS</h1>
      <div className="flex gap-4 mt-4 flex-col sm:flex-row">
        <Link href="/login" className="text-blue-500 hover:underline">Login</Link>
        <Link href="/signup" className="text-blue-500 hover:underline">Signup</Link>
        <Link href="/dashboard" className="text-blue-500 hover:underline">Dashboard</Link>
        <Link href="/admin/queue" className="text-blue-500 hover:underline">Admin</Link>
        <Link href="/menu/demo" className="text-blue-500 hover:underline">Demo Menu</Link>
      </div>
    </main>
  );
}
