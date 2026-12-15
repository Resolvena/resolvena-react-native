import { userQuery, type ResolvenaUser } from "./user";

/** The language the messenger opens in. It speaks Persian and English. */
export type ResolvenaLocale = "fa" | "en";

/** The messenger's colours. */
export type ResolvenaTheme = "light" | "dark";

/** Where the messenger is served from. Only for a self-hosted resolvena. */
export const DEFAULT_ORIGIN = "https://resolvena.com";

/** Everything the messenger needs to open: the workspace, and who is here. */
export interface ResolvenaOptions {
  /** The workspace's public key, from Settings → Install. It looks like
   *  `d24_pk_…` and is safe to ship in the app: it is on every page of the
   *  site too. */
  workspaceKey: string;
  /** The language the messenger opens in. Persian by default. */
  locale?: ResolvenaLocale;
  /** Light or dark. Light by default. */
  theme?: ResolvenaTheme;
  /** Who is signed in, if anyone. See `ResolvenaUser` for how to prove it. */
  user?: ResolvenaUser;
  /** The origin the messenger is loaded from, without a trailing slash.
   *  Only for a self-hosted resolvena. */
  origin?: string;
}

/** The page the WebView loads.
 *
 *  `/{locale}/widget` with `app=1` — the messenger's own address, in the
 *  mode made for native apps: full screen, open at once, a close button
 *  that asks the app to put it away, and the signed-in user in the query
 *  exactly as the web loader passes them. */
export function messengerUrl(options: ResolvenaOptions): string {
  const origin = (options.origin ?? DEFAULT_ORIGIN).replace(/\/+$/, "");
  const locale = options.locale ?? "fa";
  const params = new URLSearchParams({
    key: options.workspaceKey,
    theme: options.theme ?? "light",
    app: "1",
    ...(options.user ? userQuery(options.user) : {}),
  });
  return `${origin}/${locale}/widget?${params.toString()}`;
}

/** The host the messenger lives on — what a link inside a conversation is
 *  compared against before the WebView is allowed to follow it. */
export function messengerHost(options: ResolvenaOptions): string {
  const origin = options.origin ?? DEFAULT_ORIGIN;
  const match = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/i.exec(origin);
  return (match?.[1] ?? origin).toLowerCase();
}
