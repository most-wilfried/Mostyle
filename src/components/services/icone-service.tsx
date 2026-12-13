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
