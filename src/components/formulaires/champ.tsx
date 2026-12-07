import type { ReactNode } from "react"

import { Label } from "@/components/ui/label"

/* Un champ avec son libellé, une aide facultative et son message d'erreur. */
export function Champ({ id, label, aide, erreur, children }: { id: string; label: string; aide?: string; erreur?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-[0.9375rem] font-semibold">
        {label}
      </Label>
      {children}
      {aide && !erreur && (
        <p id={`${id}-aide`} className="text-[0.8125rem] text-muted-foreground">
          {aide}
        </p>
      )}
      {erreur && (
        <p id={`${id}-erreur`} className="text-[0.875rem] font-medium text-destructive">
          {erreur}
        </p>
      )}
    </div>
  )
}

/* Bandeau qui rappelle qu'aucune donnée n'est enregistrée. */
export function AvisDemonstration({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-border bg-secondary px-4 py-3 text-[0.875rem] text-secondary-foreground">{children}</p>
  )
}

export function MessageEnvoye({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div role="status" className="rounded-2xl border border-mint bg-mint/50 p-6">
      <p className="text-lg font-bold">{titre}</p>
      <div className="mt-1 text-[0.9375rem] text-muted-foreground">{children}</div>
    </div>
  )
}
