"use client"

import { RotateCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function BoutonReessayer({ libelle }: { libelle: string }) {
  return (
    <Button type="button" size="lg" className="mt-6" onClick={() => window.location.reload()}>
      <RotateCwIcon aria-hidden="true" />
      {libelle}
    </Button>
  )
}
