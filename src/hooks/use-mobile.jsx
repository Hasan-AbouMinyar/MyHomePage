import * as React from "react"

const MOBILE_BREAKPOINT = 768
const QUERY = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`

const getMatch = () =>
  typeof window !== "undefined" && window.matchMedia(QUERY).matches

export function useIsMobile() {
  // Read the media query synchronously so the first paint already uses the
  // right shell (phone vs. tablet/desktop) instead of flashing the other one.
  const [isMobile, setIsMobile] = React.useState(getMatch)

  React.useEffect(() => {
    const mql = window.matchMedia(QUERY)
    const onChange = () => setIsMobile(mql.matches)
    mql.addEventListener("change", onChange)
    onChange()
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return isMobile
}
