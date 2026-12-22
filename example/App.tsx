// The smallest app that shows the messenger: a button with an unread badge,
// and a screen it opens. Drop into an Expo app with react-native-webview
// installed; the key is the one from Settings → Install.
//
// For a signed-in user, fetch a short-lived HS256 JWT (`userToken`) from
// YOUR backend. Never mint the token in the app, and never ship
// `identity_secret` in the React Native bundle — an app bundle is public.
import { useRef, useState } from "react";
import { Modal, Pressable, SafeAreaView, Text } from "react-native";
import { ResolvenaMessenger, type ResolvenaMessengerHandle } from "@resolvena/react-native";

export default function App() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const messenger = useRef<ResolvenaMessengerHandle>(null);

  // Replace with the JWT your backend returned with the session. Leave it
  // unset for an anonymous visitor.
  const userToken: string | undefined = undefined;

  return (
    <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Pressable onPress={() => setOpen(true)}>
        <Text>پشتیبانی{unread > 0 ? ` (${unread})` : ""}</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={() => setOpen(false)}>
        <ResolvenaMessenger
          ref={messenger}
          options={{
            workspaceKey: "d24_pk_YOUR_KEY",
            locale: "fa",
            ...(userToken ? { userToken } : {}),
          }}
          onUnread={setUnread}
          onClose={() => setOpen(false)}
        />
      </Modal>
    </SafeAreaView>
  );
}
