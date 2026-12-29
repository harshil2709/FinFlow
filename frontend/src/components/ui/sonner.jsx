import { CircleCheckIcon, InfoIcon, OctagonXIcon } from "lucide-react"
import { Toaster as Sonner } from "sonner"

const Toaster = ({ theme = "system", ...props }) => (
  <Sonner
    theme={theme}
    className="toaster group"
    icons={{
      success: <CircleCheckIcon className="size-4 text-success" />,
      info: <InfoIcon className="size-4 text-primary" />,
      error: <OctagonXIcon className="size-4 text-destructive" />,
    }}
    style={{
      "--normal-bg": "var(--popover)",
      "--normal-text": "var(--popover-foreground)",
      "--normal-border": "var(--border)",
      "--border-radius": "var(--radius)",
    }}
    {...props}
  />
)

export { Toaster }
