/** Réduit une photo dans le navigateur (JPEG) : moins de données mobiles à envoyer. */
export async function reduirePhoto(fichier: File, cote = 1600): Promise<File> {
  try {
    const image = await createImageBitmap(fichier, { imageOrientation: "from-image" })
    const ratio = Math.min(1, cote / Math.max(image.width, image.height))
    const toile = document.createElement("canvas")
    toile.width = Math.round(image.width * ratio)
    toile.height = Math.round(image.height * ratio)
    toile.getContext("2d")?.drawImage(image, 0, 0, toile.width, toile.height)
    const blob = await new Promise<Blob | null>((r) => toile.toBlob(r, "image/jpeg", 0.85))
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : fichier
  } catch {
    return fichier // le serveur dira si le format n'est pas accepté
  }
}
