import { readFileSync } from "node:fs"
import { join } from "node:path"

// Next renders these documents once at build time, including their metadata.
export function renderPage(name: string) {
  const html = readFileSync(join(process.cwd(), "site", name + ".html"), "utf8")
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })
}
