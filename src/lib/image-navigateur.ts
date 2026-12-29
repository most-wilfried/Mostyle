/**
 * Décode une photo déjà réduite (largeur `cote`), au lieu de la décoder en entier.
 * Une photo d'appareil Android de 50 Mpx décodée en entier occupe environ 200 Mo :
 * assez pour faire fermer le navigateur d'un téléphone modeste. Repli : décodage complet.
 */
export async function decoderReduit(fichier: Blob, cote: number): Promise<ImageBitmap> {
  // Un petit fichier se décode sans risque, et ne doit pas être agrandi.
  if (fichier.size < 1_500_000) return createImageBitmap(fichier, { imageOrientation: "from-image" })
  try {
    return await createImageBitmap(fichier, { imageOrientation: "from-image", resizeWidth: cote, resizeQuality: "high" })
  } catch {
    return createImageBitmap(fichier, { imageOrientation: "from-image" })
  }
}

/** Réduit une photo dans le navigateur (JPEG) : moins de données mobiles à envoyer. */
export async function reduirePhoto(fichier: File, cote = 1600): Promise<File> {
  let image: ImageBitmap | null = null
  try {
    image = await decoderReduit(fichier, cote)
    const ratio = Math.min(1, cote / Math.max(image.width, image.height))
    const toile = document.createElement("canvas")
    toile.width = Math.round(image.width * ratio)
    toile.height = Math.round(image.height * ratio)
    toile.getContext("2d")?.drawImage(image, 0, 0, toile.width, toile.height)
    image.close() // mémoire rendue tout de suite, sans attendre le ramasse-miettes
    image = null
    const blob = await new Promise<Blob | null>((r) => toile.toBlob(r, "image/jpeg", 0.85))
    toile.width = 0 // libère aussi la mémoire de la toile
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : fichier
  } catch {
    return fichier // le serveur dira si le format n'est pas accepté
  } finally {
    image?.close()
  }
}
