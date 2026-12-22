import { OnglesADecouvrir, SoinsADecouvrir, VisageADecouvrir } from "@/components/accueil/a-decouvrir"
import { CoiffuresADecouvrir } from "@/components/accueil/coiffures-a-decouvrir"
import { CommentCaMarche } from "@/components/accueil/comment-ca-marche"
import { EspacePro } from "@/components/accueil/espace-pro"
import { EssaiRapide } from "@/components/accueil/essai-rapide"
import { Hero } from "@/components/accueil/hero"
import { Ouverture } from "@/components/accueil/ouverture"
import { Prestations } from "@/components/accueil/prestations"
import { Professionnels } from "@/components/accueil/professionnels"
import { QuestionsFrequentes } from "@/components/accueil/questions-frequentes"
import { Univers } from "@/components/accueil/univers"

export default function Accueil() {
  return (
    <>
      <Ouverture />
      <Hero />
      <Prestations />
      <EssaiRapide />
      <Univers />
      <CoiffuresADecouvrir />
      <OnglesADecouvrir />
      <VisageADecouvrir />
      <SoinsADecouvrir />
      <CommentCaMarche />
      <Professionnels />
      <EspacePro />
      <QuestionsFrequentes />
    </>
  )
}
