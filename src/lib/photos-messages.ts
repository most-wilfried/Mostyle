import "server-only"

import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"

import sharp, { type OutputInfo } from "sharp"

/*
 * Photos de la messagerie (et de la photo jointe à une demande) : réencodées en JPEG sans métadonnées,
 * rangées hors du dossier public, servies par /medias aux deux seules personnes de la conversation.
 */
export type ImagePrete = { data: Buffer; info: OutputInfo }

export async function preparerImage(f: FormDataEntryValue | null): Promise<ImagePrete | "photo" | "format"> {
  if (!(f instanceof File) || !f.size || f.size > 8 * 1024 * 1024) return "photo"
  if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) return "format"
  try {
    return await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 40_000_000 })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer({ resolveWithObject: true })
  } catch {
    return "format"
  }
}

/** Écrit la photo d'un message et renvoie son adresse privée. */
export async function ecrireImageMessage(conversationId: string, messageId: string, image: ImagePrete) {
  const dossier = path.join(process.cwd(), "stockage", "messages", conversationId)
  await mkdir(dossier, { recursive: true })
  await writeFile(path.join(dossier, `${messageId}.jpg`), image.data, { mode: 0o640 })
  return `/medias/messages/${conversationId}/${messageId}.jpg`
}
