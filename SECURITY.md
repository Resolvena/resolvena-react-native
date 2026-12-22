# Security

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Email **security@resolvena.com** with what you found, how to reproduce it, and what you think the impact is. You will get an acknowledgement within two working days and a fix or a plan within a week for anything confirmed.

## What is in scope

- This package: the address it loads, what it passes to the page, the channel it listens on, and what it does with links.

The messenger itself, the Resolvena API and resolvena.com are covered by the same address but are not in this repository.

## What the package does and does not do

- It loads one page from the configured origin (resolvena.com unless set otherwise) in a WebView, with the workspace key. A signed-in user is proven with a short-lived HS256 JWT in the URL fragment (`#ut=…`), or, for existing integrations, with the user's id, name, email and the HMAC of the id in the query. The identity secret is never in the app — the JWT or the hash comes from your server. Never ship `identity_secret` in the React Native bundle.
- It listens on one JavaScript channel, `ResolvenaHost`, and acts only on messages of the messenger's own shape; anything else is ignored.
- It follows navigation only on the messenger's own origin. A link anywhere else is handed to the app through `onOpenLink` and not loaded.
- It makes no network requests of its own.

## Supported versions

The latest release receives security fixes.
