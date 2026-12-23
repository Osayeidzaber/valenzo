import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Adopt } from './adopt.jsx';
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader, DrawerTitle } from './drawer.jsx';

function Filters({ form, button }) {
  const [open, setOpen] = useState(false);
  const { strings } = window.theme;
  useEffect(() => setOpen(true), []);
  return (
    <Drawer autoFocus open={open} onOpenChange={setOpen}>
      <DrawerContent aria-describedby={undefined} onCloseAutoFocus={() => button.focus()}>
        <DrawerHeader>
          <DrawerTitle>{button.dataset.title}</DrawerTitle>
          <DrawerClose className="link">{strings.close}</DrawerClose>
        </DrawerHeader>
        <Adopt node={form} className="sheet__body" />
        <DrawerFooter>
          <button className="button button--solid" form={form.id}>{strings.showResults}</button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

let root;

export function openFilters(form, button) {
  root?.unmount();
  root = createRoot(document.createElement('div'));
  root.render(<Filters form={form} button={button} />);
}
