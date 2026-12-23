// shadcn/ui sonner, restyled in theme.css
import { Toaster as Sonner } from "sonner"

const icon = (path) => (
  <svg className="icon" viewBox="0 0 20 20" aria-hidden="true">
    <path d={path} />
  </svg>
)

const Toaster = ({
  ...props
}) => (
  <Sonner
    theme="dark"
    className="toaster"
    icons={{
      success: icon("m4 10.500 4 4 8-9"),
      error: icon("M10 5v6M10 14.500h.01"),
    }}
    style={{
      "--normal-bg": "var(--ink)",
      "--normal-text": "var(--paper)",
      "--normal-border": "var(--ink)",
      "--border-radius": "var(--radius)",
    }}
    {...props}
  />
)

export { Toaster }
