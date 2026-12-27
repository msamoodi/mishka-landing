import { renderPage } from "@/lib/render-page"

export const dynamic = "force-static"

export function GET() {
  return renderPage("employers")
}
