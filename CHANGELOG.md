# Changelog

## Unreleased

## 0.1.0

- `ResolvenaMessenger`: the messenger in app mode over `react-native-webview`, with `onReady`, `onState`, `onUnread`, `onClose`, `onError` and `onOpenLink`.
- JWT (HS256) identity handoff: `options.userToken`, minted on your backend, is the recommended proof. The token is passed only in the URL fragment (`#ut=…`).
- Legacy HMAC `options.user` (`id` + `hash`) still works when `userToken` is not set. `identify()` through the ref introduces a later sign-in.
- Links that leave Resolvena go to the app, never the WebView.
- `messengerUrl`, `messengerHost`, `parseEvent` and the user helpers exported for a WebView of your own.
