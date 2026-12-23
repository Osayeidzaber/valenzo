import { useLayoutEffect, useRef } from 'react';

// Shows server-rendered markup inside React, and puts it back where it was afterwards.
export function Adopt({ node, className }) {
  const host = useRef();
  useLayoutEffect(() => {
    const home = document.createComment('');
    node.before(home);
    host.current.append(node);
    return () => home.replaceWith(node);
  }, [node]);
  return <div ref={host} className={className} data-lenis-prevent />;
}
