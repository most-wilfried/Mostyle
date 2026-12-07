import Image from "next/image";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-sky px-6 py-16 text-center">
      <Image
        src="/brand/logo.png"
        alt="Mostyle"
        width={640}
        height={575}
        priority
        className="h-auto w-56 sm:w-72"
      />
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
