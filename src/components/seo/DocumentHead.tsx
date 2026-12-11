import { useEffect } from "react"
import { useLocation } from "react-router-dom"

import { applyDocumentHead, resolvePage } from "@/seo/metadata"

const DocumentHead = () => {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    applyDocumentHead(resolvePage(pathname))
  }, [pathname])

  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const scrollToSection = () => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    }
    scrollToSection()
    const timer = window.setTimeout(scrollToSection, 60)
    return () => window.clearTimeout(timer)
  }, [pathname, hash])

  return null
}

export default DocumentHead
