# Changelog

## Unreleased

- JWT (HS256) identity handoff: `options.userToken`, minted on your backend, is the recommended proof. The token is passed only in the URL fragment (`#ut=…`).
- Legacy HMAC `options.user` (`id` + `hash`) still works when `userToken` is not set.

## 0.1.0

- `ResolvenaMessenger`: the messenger in app mode over `react-native-webview`, with `onReady`, `onState`, `onUnread`, `onClose`, `onError` and `onOpenLink`.
- A proven signed-in user through `options.user` (`id` + `hash` signed on your server), and `identify()` through the ref for a later sign-in.
- Links that leave Resolvena go to the app, never the WebView.
- `messengerUrl`, `messengerHost`, `parseEvent` and the user helpers exported for a WebView of your own.
