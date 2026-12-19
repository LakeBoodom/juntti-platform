import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Nav({ email }: { email?: string | null }) {
  return (
    <nav className="border-b bg-background">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-semibold">
            Admin
          </Link>
          <Link
            href="/paivan-visa"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Päivän visa
          </Link>
          <Link
            href="/kahvitauko"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Kahvitauko
          </Link>
          <Link
            href="/quizzes"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Visat
          </Link>
          <Link
            href="/visapaketit"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Visapaketit
          </Link>
          <Link
            href="/kuvavisat"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Kuvavisat
          </Link>
          <Link
            href="/megat"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Megat
          </Link>
          <Link
            href="/celebrities"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Julkkikset
          </Link>
          <Link
            href="/synttarit"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Synttärit
          </Link>
          <Link
            href="/schedule-rules"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Ajastus
          </Link>
          <Link
            href="/kalenteri"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Kalenteri
          </Link>
          <Link
            href="/instagram"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Instagram
          </Link>
          <Link
            href="/kaksintaistelut"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Kaksintaistelut
          </Link>
          <Link
            href="/diggaa"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Diggaa
          </Link>
        </div>
        <div className="flex items-center gap-3">
          {email && (
            <span className="text-sm text-muted-foreground">{email}</span>
          )}
          <form action="/auth/signout" method="post">
            <Button variant="outline" size="sm" type="submit">
              Kirjaudu ulos
            </Button>
          </form>
        </div>
      </div>
    </nav>
  );
}
