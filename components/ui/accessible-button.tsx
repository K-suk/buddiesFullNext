import { Button, type ButtonProps } from "@/components/ui/button"
import { forwardRef } from "react"
import { cn } from "@/lib/utils"

interface AccessibleButtonProps extends ButtonProps {
  ariaLabel?: string
  ariaDescribedBy?: string
  loading?: boolean
  loadingText?: string
}

export const AccessibleButton = forwardRef<HTMLButtonElement, AccessibleButtonProps>(
  ({ children, ariaLabel, ariaDescribedBy, loading, loadingText, className, disabled, ...props }, ref) => {
    return (
      <Button
        ref={ref}
        className={cn(
          // Focus styles for better accessibility
          "focus:ring-2 focus:ring-ubc-blue focus:ring-offset-2 focus:outline-none",
          // High contrast mode support
          "forced-colors:border-[ButtonBorder] forced-colors:text-[ButtonText]",
          className,
        )}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        aria-busy={loading}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <span className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
            {loadingText || "Loading..."}
          </span>
        ) : (
          children
        )}
      </Button>
    )
  },
)

AccessibleButton.displayName = "AccessibleButton"
