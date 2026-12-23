import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { MorphingDialog, MorphingDialogClose, MorphingDialogContainer, MorphingDialogContent, MorphingDialogImage, MorphingDialogTrigger } from './morphing-dialog.jsx';

let current;

export function openPhoto(button) {
  current?.unmount();
  const root = (current = createRoot(document.createElement('div')));
  const { strings } = window.theme;
  const image = button.parentElement.querySelector('img');
  const close = () => {
    root.unmount();
    if (current === root) current = null;
  };
  root.render(
    <MorphingDialog returnFocus={button} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
      {createPortal(
        <MorphingDialogTrigger className="photo__origin">
          <MorphingDialogImage src={image.currentSrc} alt="" />
        </MorphingDialogTrigger>,
        button.parentElement,
      )}
      <MorphingDialogContainer onClosed={close}>
        <MorphingDialogContent className="photo__content" label={image.alt || strings.photo}>
          <MorphingDialogImage src={image.src} alt={image.alt} />
          <MorphingDialogClose className="photo__close" label={strings.close}>
            <svg className="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="m4.500 4.500 11 11m0-11-11 11" /></svg>
          </MorphingDialogClose>
        </MorphingDialogContent>
      </MorphingDialogContainer>
    </MorphingDialog>,
  );
}
