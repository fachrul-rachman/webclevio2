export default function Footer() {
  return (
    <footer className="w-full border-t border-black/10 dark:border-white/15 bg-background">
      <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-black/70 dark:text-white/70 flex items-center justify-between">
        <p aria-label="Hak cipta">© {new Date().getFullYear()} CLEVIO BOT</p>
        <p className="hidden sm:block">Bangun agent AI dengan UI sederhana.</p>
      </div>
    </footer>
  );
}

