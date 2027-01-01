'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useLang } from './Lang';

/** A link that stays in the visitor's language. Write the English address. */
export default function Link({ href, ...rest }: Omit<ComponentProps<typeof NextLink>, 'href'> & { href: string }) {
  const { to } = useLang();
  return <NextLink href={href.startsWith('/') ? to(href) : href} {...rest} />;
}
