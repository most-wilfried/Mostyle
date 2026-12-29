"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { ExternalLinkIcon, LoaderCircleIcon, RefreshCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { lien } from "@/i18n/config"
import { useLangue } from "@/i18n/client"
import { fcfa } from "@/lib/site"

/*
 * Étape de paiement d'un essai : le prix est débité des crédits d'essai (vérifié par le serveur).
 * Sans assez de crédits : recharge dans un nouvel onglet, pour garder les photos déjà prises ici,
 * puis « J'ai rechargé » relit le solde sans recharger la page.
 */
export function PaiementCredits({ montant, solde, test, onPayer }: { montant: number; solde: number; test: boolean; onPayer: () => void }) {
  const { langue, t } = useLangue()
  const e = t.essaiPhoto.paiement
  const router = useRouter()
  const [relecture, relire] = useTransition()
  const prix = fcfa(montant, langue)
  const payer = (
    <Button type="button" size="lg" onClick={onPayer}>
      {e.payer.replace("{prix}", prix)}
    </Button>
  )
  if (test)
    return (
      <>
        <p className="text-[0.875rem] text-muted-foreground">{e.test}</p>
        <div>{payer}</div>
      </>
    )
  return (
    <>
      <p className="text-[0.9375rem] font-semibold">{e.solde.replace("{solde}", fcfa(solde, langue))}</p>
      {solde >= montant ? (
        <div>{payer}</div>
      ) : (
        <>
          <p className="text-[0.875rem] text-muted-foreground">{e.soldeInsuffisant}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg">
              <a href={lien(langue, "/credits")} target="_blank" rel="noopener">
                {e.recharger}
                <ExternalLinkIcon aria-hidden="true" />
              </a>
            </Button>
            <Button type="button" variant="outline" size="lg" disabled={relecture} onClick={() => relire(() => router.refresh())}>
              {relecture ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <RefreshCwIcon aria-hidden="true" />}
              {e.jaiRecharge}
            </Button>
          </div>
        </>
      )}
    </>
  )
}
