export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-sky px-6 py-16 text-center">
      <div className="flex gap-2" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-primary" />
        <span className="h-3 w-3 rounded-full bg-rose" />
        <span className="h-3 w-3 rounded-full bg-mint" />
      </div>
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Mostyle
      </h1>
      <p className="max-w-md text-lg leading-8">
        Essayez une coiffure sur votre photo, puis trouvez le professionnel qui
        la réalise, en salon ou à domicile.
      </p>
      <p className="rounded-full bg-white px-4 py-2 text-sm">
        Site en construction
      </p>
    </main>
  );
}
