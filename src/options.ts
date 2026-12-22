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
  /** A short-lived HS256 JWT minted on your backend with the workspace
   *  identity secret. This is the recommended way to prove who is signed
   *  in: every field inside a valid token is stored as a verified fact.
   *  Fetch it from your own authenticated endpoint; never ship
   *  `identity_secret` in the app bundle, and never mint the token in
   *  the app. When set, it is the identity proof and legacy `user`
   *  fields are left off the address. */
  userToken?: string;
  /** Who is signed in, if anyone. Legacy HMAC (`id` + `hash`) still
   *  works when `userToken` is not set. See `ResolvenaUser`. */
  user?: ResolvenaUser;
  /** The origin the messenger is loaded from, without a trailing slash.
   *  Only for a self-hosted resolvena. */
  origin?: string;
}

/** Whether a JWT was given as the identity proof. An empty string is
 *  treated as absent, the same way the messenger's boot does. */
function hasUserToken(
  options: ResolvenaOptions,
): options is ResolvenaOptions & { userToken: string } {
  return typeof options.userToken === "string" && options.userToken.length > 0;
}

/** The page the WebView loads.
 *
 *  `/{locale}/widget` with `app=1` — the messenger's own address, in the
 *  mode made for native apps: full screen, open at once, a close button
 *  that asks the app to put it away. A JWT identity proof travels only
 *  in the URL fragment (`#ut=…`), which the messenger reads from
 *  `window.location.hash` and which is never sent to HTTP servers or
 *  written to access logs. Legacy HMAC (`uid` / `uhash`) stays in the
 *  query when `userToken` is not set, as existing integrations send it. */
export function messengerUrl(options: ResolvenaOptions): string {
  const origin = (options.origin ?? DEFAULT_ORIGIN).replace(/\/+$/, "");
  const locale = options.locale ?? "fa";
  const provenByToken = hasUserToken(options);
  const params = new URLSearchParams({
    key: options.workspaceKey,
    theme: options.theme ?? "light",
    app: "1",
    ...(!provenByToken && options.user ? userQuery(options.user) : {}),
  });
  const url = `${origin}/${locale}/widget?${params.toString()}`;
  // The messenger reads `ut` only from the fragment. Putting the JWT in
  // the query would be ignored, and would also leak it into access logs.
  return provenByToken ? `${url}#ut=${encodeURIComponent(options.userToken)}` : url;
}

/** The host the messenger lives on — what a link inside a conversation is
 *  compared against before the WebView is allowed to follow it. */
export function messengerHost(options: ResolvenaOptions): string {
  const origin = options.origin ?? DEFAULT_ORIGIN;
  const match = /^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/i.exec(origin);
  return (match?.[1] ?? origin).toLowerCase();
}
