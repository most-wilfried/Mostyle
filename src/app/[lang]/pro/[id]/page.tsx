import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import {
  ClockIcon,
  HeartHandshakeIcon,
  HouseIcon,
  MapPinIcon,
  MessageCircleIcon,
  StoreIcon,
} from "lucide-react";

import {
  demanderRealisation,
  demarrerConversation,
} from "@/app/actions/messagerie";
import { SectionCommentaires } from "@/components/commentaires/section-commentaires";
import { Chargement } from "@/components/espace/blocs";
import { EssayerSurMoi } from "@/components/realisations/essayer-sur-moi";
import { Button } from "@/components/ui/button";
import {
  FrostedFolderLookbook,
  type FolderSheet,
} from "@/components/ui/frosted-folder-lookbook";
import {
  VisionneuseVues,
  type PhotoVue,
} from "@/components/vues/visionneuse-vues";
import {
  estService,
  recoitAuSalon,
  seDeplace,
  vuesPour,
  type Deplacement,
  type Service,
  type Vue,
} from "@/data/services";
import { lien } from "@/i18n/config";
import { getDictionnaire, getLangue } from "@/i18n/serveur";
import { commentairesDe, ontEchange } from "@/lib/commentaires";
import { prisma } from "@/lib/prisma";
import { utilisateurCourant } from "@/lib/session";
import { estOuvert, ORDRE_JOURS } from "@/lib/horaires";
import { fcfa } from "@/lib/site";
import { cn } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getDictionnaire()).navigation.professionnels };
}

export default function PagePro({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Chargement />}>
      <Contenu params={params} />
    </Suspense>
  );
}

async function Contenu({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const langue = await getLangue();
  const t = await getDictionnaire();
  const p = t.pagePro;
  const [moi, pro] = await Promise.all([
    utilisateurCourant(),
    prisma.professionnel.findUnique({
      where: { userId: id },
      include: {
        user: { select: { prenom: true, nom: true } },
        realisations: { orderBy: { creeLe: "desc" }, include: { vues: true } },
        tarifs: { orderBy: [{ service: "asc" }, { prixMin: "asc" }] },
        horaires: true,
      },
    }),
  ]);
  const soi = moi?.id === id;
  // Un profil non actif n'est visible que par son propriétaire et l'équipe.
  if (
    !pro ||
    (pro.statut !== "actif" && !soi && moi?.role !== "administrateur")
  )
    notFound();
  const [commentaires, aEchange] = await Promise.all([
    commentairesDe(id, moi?.id ?? null),
    moi && !soi ? ontEchange(moi.id, id) : Promise.resolve(false),
  ]);
  const nom = pro.nomSalon ?? `${pro.user.prenom} ${pro.user.nom}`;
  const d = pro.deplacement as Deplacement;
  const pp = t.profilPro;
  const ouvert = pro.horaires.length
    ? estOuvert(pro.horaires, new Date())
    : null;
  // Portfolio : les 4 dernières réalisations qui ont une photo (la vue de face d'abord).
  const tirages: FolderSheet[] = pro.realisations
    .map((r) => {
      const photo =
        r.vues.find((v) => v.vue === "face") ??
        r.vues.find((v) => v.vue === "main") ??
        r.vues[0];
      if (!photo) return null;
      const service: Service = estService(r.service) ? r.service : "coiffure";
      return {
        image: photo.fichier,
        alt: r.titre,
        code: t.services.noms[service],
        title: r.titre,
        detail: r.prix !== null ? fcfa(r.prix, langue) : undefined,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .slice(0, 4);

  return (
    <>
      <div className="border-b border-border bg-gradient-to-br from-sky via-background to-rose-soft/60">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div className="flex items-center gap-4">
            <span className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-sky to-rose-soft text-3xl font-bold shadow-soft sm:size-24">
              {pro.photo ? (
                <Image
                  src={pro.photo}
                  alt=""
                  fill
                  unoptimized
                  priority
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                nom.slice(0, 1)
              )}
            </span>
            <div className="min-w-0">
              <p className="surtitre">
                {pro.services
                  .map((s) => t.services.noms[s as Service] ?? s)
                  .join(" · ")}
              </p>
              <h1 className="titre-hero mt-2">{nom}</h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <MapPinIcon aria-hidden="true" className="size-4" />
                  {pro.quartier}, {pro.ville}
                </span>
                {recoitAuSalon(d) && (
                  <span className="inline-flex items-center gap-1">
                    <StoreIcon aria-hidden="true" className="size-4" />
                    {t.pros.recoitSalon}
                  </span>
                )}
                {seDeplace(d) && (
                  <span className="inline-flex items-center gap-1">
                    <HouseIcon aria-hidden="true" className="size-4" />
                    {t.pros.seDeplace}
                  </span>
                )}
                {ouvert !== null && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-semibold",
                      ouvert ? "text-mint-strong" : "text-muted-foreground",
                    )}
                  >
                    <ClockIcon aria-hidden="true" className="size-4" />
                    {ouvert ? pp.ouvertMaintenant : pp.fermeMaintenant}
                  </span>
                )}
              </p>
            </div>
          </div>
          {soi ? (
            <p className="rounded-xl bg-card px-4 py-3 text-[0.9375rem] font-medium shadow-soft">
              {p.soi}
            </p>
          ) : moi ? (
            <form action={demarrerConversation}>
              <input type="hidden" name="pro" value={id} />
              <input type="hidden" name="langue" value={langue} />
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                <MessageCircleIcon aria-hidden="true" />
                {p.contacter}
              </Button>
            </form>
          ) : (
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link
                href={lien(
                  langue,
                  `/connexion?suite=${encodeURIComponent(`/pro/${id}`)}`,
                )}
              >
                <MessageCircleIcon aria-hidden="true" />
                {p.seConnecter}
              </Link>
            </Button>
          )}
        </div>
      </div>
      <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        {pro.presentation && (
          <section>
            <h2 className="text-lg font-bold">{p.presentation}</h2>
            <p className="mt-1 max-w-2xl text-[0.9375rem]">
              {pro.presentation}
            </p>
          </section>
        )}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <section className="rounded-2xl border border-border bg-card p-5 lg:col-span-2">
            <h2 className="text-lg font-bold">{pp.tarifs}</h2>
            {pro.tarifs.length === 0 ? (
              <p className="mt-2 text-muted-foreground">{pp.aucunTarif}</p>
            ) : (
              <ul className="mt-3 divide-y divide-border">
                {pro.tarifs.map((tr) => (
                  <li
                    key={tr.id}
                    className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold">{tr.libelle}</p>
                      <p className="text-[0.8125rem] text-muted-foreground">
                        {t.services.noms[tr.service as Service] ?? tr.service}
                        {tr.dureeMinutes ? ` · ${tr.dureeMinutes} min` : ""}
                        {tr.criteres ? ` · ${tr.criteres}` : ""}
                        {tr.mechesAPart ? ` · ${pp.meches}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">
                        {fcfa(tr.prixMin, langue)}
                        {tr.prixMax ? ` – ${fcfa(tr.prixMax, langue)}` : ""}
                      </p>
                      <span
                        className={cn(
                          "inline-block rounded-full px-2 py-0.5 text-[0.75rem] font-semibold",
                          tr.type === "fixe" ? "bg-sky" : "bg-rose-soft",
                        )}
                      >
                        {tr.type === "fixe"
                          ? t.pros.prixFixe
                          : t.pros.discutable}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {pro.fraisDeplacement != null && seDeplace(d) && (
              <p className="mt-3 rounded-xl bg-muted px-3.5 py-2.5 text-[0.875rem]">
                {pp.deplacementEnPlus.replace(
                  "{prix}",
                  fcfa(pro.fraisDeplacement, langue),
                )}
              </p>
            )}
          </section>
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-lg font-bold">{pp.horaires}</h2>
            {pro.horaires.length === 0 ? (
              <p className="mt-2 text-muted-foreground">
                {pp.horairesNonRenseignes}
              </p>
            ) : (
              <dl className="mt-3 space-y-1.5 text-[0.9375rem]">
                {ORDRE_JOURS.map((j) => {
                  const h = pro.horaires.find((x) => x.jour === j);
                  return (
                    <div key={j} className="flex justify-between gap-3">
                      <dt className="font-medium">{pp.jours[j]}</dt>
                      <dd className={h ? "" : "text-muted-foreground"}>
                        {h ? `${h.debut} – ${h.fin}` : pp.ferme}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </section>
        </div>
        <section>
          <h2 className="text-lg font-bold">{p.realisations}</h2>
          {pro.realisations.length === 0 ? (
            <p className="mt-2 text-muted-foreground">{p.aucuneRealisation}</p>
          ) : (
            <>
              {tirages.length > 0 && (
                <FrostedFolderLookbook
                  title={nom}
                  subtitle={pro.services
                    .slice(0, 3)
                    .map((s) => t.services.noms[s as Service] ?? s)
                    .join(" · ")}
                  line={`${pro.quartier}, ${pro.ville}`}
                  footer={`${p.portfolio.pied} · Mostyle`}
                  sheets={tirages}
                  openLabel={p.portfolio.ouvrir}
                  closeLabel={p.portfolio.fermer}
                  tint="var(--primary)"
                  paper="var(--card)"
                  paperInk="var(--card-foreground)"
                  paperMuted="var(--muted-foreground)"
                  background="var(--sky)"
                  ink="var(--foreground)"
                  height="clamp(30rem, 78svh, 42rem)"
                  className="mt-4 rounded-2xl border border-border"
                />
              )}
              <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {pro.realisations.map((r) => {
                  const service: Service = estService(r.service)
                    ? r.service
                    : "coiffure";
                  const vues: PhotoVue[] = vuesPour(service).map((v: Vue) => {
                    const x = r.vues.find((y) => y.vue === v);
                    return x
                      ? {
                          vue: v,
                          src: x.fichier,
                          largeur: x.largeur,
                          hauteur: x.hauteur,
                        }
                      : { vue: v };
                  });
                  return (
                    <li key={r.id} className="space-y-3">
                      <VisionneuseVues vues={vues} alt={r.titre} />
                      <div>
                        <p className="font-bold">{r.titre}</p>
                        <p className="text-[0.875rem] text-muted-foreground">
                          {t.services.noms[service]}
                          {r.prix !== null && <> · {fcfa(r.prix, langue)}</>}
                        </p>
                        {r.description && (
                          <p className="mt-1 text-[0.9375rem]">
                            {r.description}
                          </p>
                        )}
                      </div>
                      {!soi && (
                        <div className="flex flex-wrap items-start gap-2">
                          <form action={demanderRealisation}>
                            <input
                              type="hidden"
                              name="realisation"
                              value={r.id}
                            />
                            <input type="hidden" name="langue" value={langue} />
                            <Button type="submit" size="sm">
                              <HeartHandshakeIcon aria-hidden="true" />
                              {p.demander}
                            </Button>
                          </form>
                          <EssayerSurMoi />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
        <SectionCommentaires
          cibleId={id}
          commentaires={commentaires}
          moiId={moi?.id ?? null}
          peutCommenter={aEchange}
          estTitulaire={soi}
          cheminRetour={`/pro/${id}`}
        />
      </div>
    </>
  );
}
