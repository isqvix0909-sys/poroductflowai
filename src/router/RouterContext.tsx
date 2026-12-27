import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { getRouteMeta, normalizePathname, resolveRoute, type ResolvedRoute } from './routes';

interface RouterContextValue {
  pathname: string;
  route: ResolvedRoute;
  navigate: (to: string, options?: { replace?: boolean; hash?: string }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(url: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState(() => normalizePathname(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setPathname(normalizePathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const route = useMemo(() => resolveRoute(pathname), [pathname]);

  // Synchronize document title, SEO meta tags, OpenGraph, and canonical URL per route
  useEffect(() => {
    const meta = getRouteMeta(route);
    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);

    const canonicalUrl = `${window.location.origin}${meta.canonicalPath}`;
    upsertCanonical(canonicalUrl);
    upsertMetaTag('property', 'og:url', canonicalUrl);
  }, [route]);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean; hash?: string }) => {
      const [rawPathPart, rawHashPart] = to.split('#');
      const nextPath = normalizePathname(rawPathPart || '/');
      const targetHash = options?.hash ?? (rawHashPart ? `#${rawHashPart}` : '');
      const nextUrl = `${nextPath}${targetHash}`;

      if (nextPath !== pathname) {
        if (options?.replace) {
          window.history.replaceState(null, '', nextUrl);
        } else {
          window.history.pushState(null, '', nextUrl);
        }
        setPathname(nextPath);
      } else if (targetHash) {
        window.history.replaceState(null, '', nextUrl);
      }

      if (targetHash) {
        window.requestAnimationFrame(() => {
          const targetEl = document.getElementById(targetHash.replace(/^#/, ''));
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [pathname],
  );

  const value = useMemo(() => ({ pathname, route, navigate }), [pathname, route, navigate]);
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

interface RouterLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
}

export function Link({ to, onClick, children, ...rest }: RouterLinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
