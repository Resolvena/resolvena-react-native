<p align="center">
  <img src="https://raw.githubusercontent.com/Resolvena/.github/main/profile/resolvena-icon.svg" width="72" alt="">
</p>
<h1 align="center">Resolvena for React Native</h1>
<p align="center">
  The <a href="https://resolvena.com">Resolvena</a> AI support messenger inside a React Native or Expo app: one component over <code>react-native-webview</code>, with a signed-in user the store can prove and a close button that talks to your navigation.
</p>
<p align="center">
  <a href="https://github.com/Resolvena/resolvena-react-native/actions/workflows/ci.yml"><img src="https://github.com/Resolvena/resolvena-react-native/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/@resolvena/react-native"><img src="https://img.shields.io/npm/v/@resolvena/react-native?label=%40resolvena%2Freact-native" alt="npm"></a>
  <img src="https://img.shields.io/badge/react--native-%E2%89%A50.73-20232A" alt="React Native ≥ 0.73">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-0e7c86" alt="MIT"></a>
</p>

## Install

```sh
npm i @resolvena/react-native react-native-webview
```

The package is a thin layer over [`react-native-webview`](https://github.com/react-native-webview/react-native-webview): the messenger is the same one a website shows, served by Resolvena, in the mode made for apps. Nothing about what it says lives in the app — a fix on the service reaches every app without a release. Expo: `npx expo install react-native-webview`.

For voice messages, declare the microphone: `RECORD_AUDIO` in `AndroidManifest.xml`, `NSMicrophoneUsageDescription` in `Info.plist`. Without them the mic button simply does nothing.

## Open it

```tsx
import { ResolvenaMessenger } from "@resolvena/react-native";

function SupportScreen({ navigation }) {
  return (
    <ResolvenaMessenger
      options={{
        workspaceKey: "d24_pk_…", // Settings → Install in your workspace
        locale: "fa", // or "en"
      }}
      onClose={() => navigation.goBack()}
    />
  );
}
```

That is a full-screen messenger on a screen of its own; its close button fires `onClose`, and popping the screen is yours. It fills whatever it is put in, so a tab or a sheet works the same way.

## Who is signed in

The recommended proof is a short-lived **JWT (HS256)** minted on **your backend** with the workspace identity secret (Settings → Install → Create a signing key). Every field inside a valid token — `sub` (your user id) plus optional `name`, `email`, `phone`, `plan` and `attributes` — is stored as a verified fact.

```tsx
<ResolvenaMessenger
  options={{
    workspaceKey: "d24_pk_…",
    userToken: session.resolvenaUserToken, // HS256 JWT from YOUR server
  }}
/>
```

**Mint the JWT on your server.** Fetch a short-lived `userToken` from an authenticated endpoint on your backend, the same way you fetch any other session credential. **Never ship `identity_secret` in the React Native app bundle** — an app bundle is public — and never sign the token in the app. A typical token lasts one hour (`exp` is required; the messenger accepts at most 24 hours).

This package puts the JWT **only in the URL fragment** (`#ut=…`). The messenger reads `ut` from `window.location.hash`. Fragments stay on the device: they are not sent to HTTP servers and they are not written to access logs.

When `userToken` is set, it is the identity proof. Legacy `user` fields are left off the address so the two proofs do not conflict.

A proven identity has to be there when the messenger opens, because it travels in the boot request. Someone who signs in after the messenger opened can be introduced through the ref, as a claim:

```tsx
const messenger = useRef<ResolvenaMessengerHandle>(null);
messenger.current?.identify({ id: "u_1024", name: "Sara", email: "sara@example.com" });
```

`identify()` never overwrites a field that a JWT already verified. To prove a new identity, open the messenger again with a fresh `userToken`.

### Legacy HMAC

Existing integrations that pass `user` with `id` and `hash` keep working when `userToken` is not set:

```tsx
<ResolvenaMessenger
  options={{
    workspaceKey: "d24_pk_…",
    user: {
      id: "u_1024",
      hash: session.resolvenaHash, // hmac_sha256(identitySecret, id), from YOUR server
      name: "Sara",
      email: "sara@example.com",
      plan: "gold",
    },
  }}
/>
```

With `id` and `hash` the id is **proven**. Name, email and plan sent with a hash are unverified claims. Without `hash` the details are still sent, as a claim, and the inbox marks them as one. Compute the hash on your backend; the identity secret stays off the device.

## What it tells you

| Prop         | When                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `onReady`    | The messenger booted and is showing the conversation.                                                                      |
| `onState`    | Whether the panel is open and how many replies are unread, every time either changes.                                      |
| `onUnread`   | The unread count, only when it changes — for a badge on your own button.                                                   |
| `onClose`    | The person pressed the messenger's close button. Pop the screen.                                                           |
| `onError`    | It could not start: a wrong key, a revoked one, no network.                                                                |
| `onOpenLink` | A link in a conversation that leads off resolvena. The WebView never follows it; by default it goes to the system browser. |

`theme: "dark"`, `backgroundColor` for the frame behind the page while it loads, `style` for layout, and `origin` for a self-hosted Resolvena complete the options. `messengerUrl(options)` is exported for anyone who would rather open the same page in a WebView of their own.

## How it talks to the app

The page posts JSON strings through `window.ReactNativeWebView.postMessage` — `{ source: "dastyar24", type: "ready" | "state" | "close" | "error", … }` — and listens for `{ source: "dastyar24-host", type: "identify", data }` on its own window. `dastyar24` is the web loader's original name and a contract with every site that embeds it. `parseEvent` is exported if you drive the WebView yourself.

## Development

```sh
pnpm install
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

Tests run in Node against fakes of the two native modules (`test/mocks`); nothing here needs a simulator.

## License

MIT
