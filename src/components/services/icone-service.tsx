import {
  BrushIcon,
  EyeIcon,
  FeatherIcon,
  FootprintsIcon,
  GemIcon,
  HandHeartIcon,
  HandIcon,
  PencilLineIcon,
  ScissorsIcon,
  ScissorsLineDashedIcon,
  SmileIcon,
  type LucideIcon,
} from "lucide-react"

import type { Service } from "@/data/services"

export const ICONES_SERVICES: Record<Service, LucideIcon> = {
  coiffure: ScissorsIcon,
  barbier: ScissorsLineDashedIcon,
  manucure: HandIcon,
  pedicure: FootprintsIcon,
  ongles: GemIcon,
  maquillage: BrushIcon,
  microblading: PencilLineIcon,
  cils: EyeIcon,
  "soins-visage": SmileIcon,
  epilation: FeatherIcon,
  massage: HandHeartIcon,
}

/** Fond doux de chaque pastille, en alternant les couleurs de la palette. */
export const FONDS_SERVICES: Record<Service, string> = {
  coiffure: "bg-sky",
  barbier: "bg-rose-soft",
  manucure: "bg-mint",
  pedicure: "bg-sky",
  ongles: "bg-rose-soft",
  maquillage: "bg-mint",
  microblading: "bg-sky",
  cils: "bg-rose-soft",
  "soins-visage": "bg-mint",
  epilation: "bg-sky",
  massage: "bg-rose-soft",
}
