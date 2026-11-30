"use client";

import { useEffect, useState } from "react";

// Vira false depois da primeira página exibida nesta aba.
let firstPage = true;

/**
 * Transição suave a cada troca de página dentro do site. Na primeira página
 * aberta não anima, para o conteúdo aparecer o quanto antes.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const [animate] = useState(() => !firstPage);

  useEffect(() => {
    firstPage = false;
  }, []);

  return <div className={animate ? "page-enter" : undefined}>{children}</div>;
}
