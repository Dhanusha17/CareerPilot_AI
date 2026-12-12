export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 px-6 py-6 text-center text-sm text-slate-400">
      <p>
        © {new Date().getFullYear()} CareerPilot AI.
        All rights reserved.
      </p>
      <p className="mt-2">
        Helping freshers build their careers.
      </p>
    </footer>
  );
}