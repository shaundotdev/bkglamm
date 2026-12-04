import { revalidatePath } from 'next/cache'
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  Payload,
  PayloadRequest,
} from 'payload'

/**
 * Refreshes the cached pages that show a document as soon as it is saved, so edits
 * appear on the site immediately instead of after the pages' 60-second refresh.
 *
 * A target is either a URL path ("/about") or a route pattern ending in a page
 * type ("/shop/[slug]" + "page"). EVERY_PAGE refreshes the whole site, for things
 * shown in the shared layout (navigation, footer, media).
 */
type Target = string | { path: string; type: 'page' | 'layout' }

export const EVERY_PAGE: Target = { path: '/', type: 'layout' }
export const ALL_PRODUCT_PAGES: Target = { path: '/shop/[slug]', type: 'page' }

function refresh(targets: Target[], req: PayloadRequest) {
  // Set `context: { disableRevalidate: true }` on local API calls (seed scripts,
  // migrations) to skip this.
  if (req.context?.disableRevalidate) return
  for (const target of targets) {
    try {
      if (typeof target === 'string') revalidatePath(target)
      else revalidatePath(target.path, target.type)
    } catch (err) {
      // Outside a Next.js request (e.g. `payload run` scripts) there is no cache to clear.
      logSkip(req.payload, target, err)
    }
  }
}

function logSkip(payload: Payload, target: Target, err: unknown) {
  const path = typeof target === 'string' ? target : target.path
  payload.logger.debug(`Skipped revalidating ${path}: ${(err as Error)?.message}`)
}

/** For a global: refresh these pages whenever it is saved. */
export const revalidateGlobal =
  (...targets: Target[]): GlobalAfterChangeHook =>
  ({ doc, req }) => {
    refresh(targets, req)
    return doc
  }

/**
 * For a collection: refresh these pages whenever a document is saved or deleted.
 * `perDoc` adds pages that depend on the document itself (e.g. its own URL); it is
 * called with the new version and, on save, the previous one too, so renaming a
 * slug also refreshes the old URL.
 */
export const revalidateCollection = (
  targets: Target[],
  perDoc?: (doc: Record<string, unknown>) => Target[],
): { afterChange: CollectionAfterChangeHook[]; afterDelete: CollectionAfterDeleteHook[] } => ({
  afterChange: [
    ({ doc, previousDoc, req }) => {
      const docTargets = perDoc ? [...perDoc(doc), ...(previousDoc ? perDoc(previousDoc) : [])] : []
      refresh([...targets, ...docTargets], req)
      return doc
    },
  ],
  afterDelete: [
    ({ doc, req }) => {
      refresh([...targets, ...(perDoc ? perDoc(doc) : [])], req)
      return doc
    },
  ],
})
