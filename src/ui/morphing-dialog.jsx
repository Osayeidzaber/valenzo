// Motion Primitives morphing dialog, restyled in theme.css
import React, {
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { createPortal } from 'react-dom';

const MorphingDialogContext =
  React.createContext(null);

function useMorphingDialog() {
  const context = useContext(MorphingDialogContext);
  if (!context) {
    throw new Error(
      'useMorphingDialog must be used within a MorphingDialogProvider'
    );
  }
  return context;
}

function MorphingDialogProvider({
  children,
  returnFocus
}) {
  const [isOpen, setIsOpen] = useState(false);
  const uniqueId = useId();
  useEffect(() => setIsOpen(true), []);

  const contextValue = useMemo(
    () => ({
      isOpen,
      setIsOpen,
      uniqueId,
      returnFocus,
    }),
    [isOpen, uniqueId, returnFocus]
  );

  return (
    <MorphingDialogContext.Provider value={contextValue}>
      {children}
    </MorphingDialogContext.Provider>
  );
}

function MorphingDialog({
  children,
  transition,
  returnFocus
}) {
  return (
    <MorphingDialogProvider returnFocus={returnFocus}>
      <MotionConfig reducedMotion='user' transition={transition}>{children}</MotionConfig>
    </MorphingDialogProvider>
  );
}

// The picture in the page: the dialog grows out of it and shrinks back into it.
function MorphingDialogTrigger({
  children,
  className
}) {
  const { uniqueId } = useMorphingDialog();

  return (
    <motion.div layoutId={`dialog-${uniqueId}`} className={className} aria-hidden='true'>
      {children}
    </motion.div>
  );
}

function MorphingDialogContent({
  children,
  className,
  label
}) {
  const { setIsOpen, isOpen, uniqueId, returnFocus } = useMorphingDialog();
  const containerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
      // Close is the only control in here.
      if (event.key === 'Tab') event.preventDefault();
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [setIsOpen]);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-locked', isOpen);
    if (isOpen) containerRef.current?.querySelector('button').focus({ preventScroll: true });
    else returnFocus?.focus({ preventScroll: true });
    return () => document.documentElement.removeAttribute('data-locked');
  }, [isOpen, returnFocus]);

  return (
    <motion.div
      ref={containerRef}
      layoutId={`dialog-${uniqueId}`}
      className={className}
      onClick={() => setIsOpen(false)}
      role='dialog'
      aria-modal='true'
      aria-label={label}
    >
      {children}
    </motion.div>
  );
}

function MorphingDialogContainer({
  children,
  onClosed
}) {
  const { isOpen, uniqueId } = useMorphingDialog();
  return createPortal(
    <AnimatePresence initial={false} mode='sync' onExitComplete={onClosed}>
      {isOpen && (
        <>
          <motion.div
            key={`backdrop-${uniqueId}`}
            className='photo__backdrop'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <div className='photo'>
            {children}
          </div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}

function MorphingDialogImage({
  src,
  alt,
  className,
  style
}) {
  const { uniqueId } = useMorphingDialog();

  return (
    <motion.img
      src={src}
      alt={alt}
      className={className}
      layoutId={`dialog-img-${uniqueId}`}
      style={style}
    />
  );
}

function MorphingDialogClose({
  children,
  className,
  label
}) {
  const { setIsOpen, uniqueId } = useMorphingDialog();

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, [setIsOpen]);

  return (
    <motion.button
      onClick={handleClose}
      type='button'
      aria-label={label}
      key={`dialog-close-${uniqueId}`}
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {children}
    </motion.button>
  );
}

export {
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContainer,
  MorphingDialogContent,
  MorphingDialogClose,
  MorphingDialogImage,
};
