// shadcn/ui drawer, restyled in theme.css
import { Drawer as DrawerPrimitive } from "vaul"

function Drawer({
  ...props
}) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />
}

function DrawerPortal({
  ...props
}) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({
  ...props
}) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

function DrawerOverlay({
  ...props
}) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className="sheet__overlay"
      {...props}
    />
  )
}

function DrawerContent({
  children,
  ...props
}) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className="sheet"
        {...props}
      >
        <div className="sheet__handle" aria-hidden="true" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  )
}

function DrawerHeader({
  ...props
}) {
  return (
    <div
      data-slot="drawer-header"
      className="sheet__head"
      {...props}
    />
  )
}

function DrawerFooter({
  ...props
}) {
  return (
    <div
      data-slot="drawer-footer"
      className="sheet__foot"
      {...props}
    />
  )
}

function DrawerTitle({
  ...props
}) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      {...props}
    />
  )
}

export { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle }
