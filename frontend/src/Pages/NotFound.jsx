import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center bg-slate-950 text-white">

      <h1 className="text-7xl font-bold text-blue-400">
        404
      </h1>

      <h2 className="mt-4 text-2xl font-semibold">
        Page Not Found
      </h2>

      <p className="mt-3 text-slate-400">
        The page you requested does not exist.
      </p>

      <Link
        to="/"
        className="mt-6 rounded-lg bg-blue-600 px-6 py-3"
      >
        Return Home
      </Link>

    </main>
  );
}