// Cult UI side panel, restyled in theme.css. It slides with transform and opacity; the original resized its width and height.
import { forwardRef } from "react"
import { AnimatePresence, motion, MotionConfig } from "motion/react"

const ease = [0.22, 1, 0.36, 1]

export const SidePanel = forwardRef(
  ({ panelOpen, handlePanelOpen, className, label, renderButton, children }, ref) => (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            ref={ref}
            className={className}
            role="region"
            aria-label={label}
            tabIndex={-1}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0, transition: { duration: 0.3, ease } }}
            exit={{ opacity: 0, x: 24, transition: { duration: 0.18, ease } }}
          >
            {renderButton && renderButton(handlePanelOpen)}
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  )
)

SidePanel.displayName = "SidePanel"
