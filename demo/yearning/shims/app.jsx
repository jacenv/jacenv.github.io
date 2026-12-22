// Everything around the screens that would normally be native, networked or signed in.
import { useEffect } from "react";
import { Image as RNImage, View } from "react-native";
import Ionicons from "./ionicons.jsx";
import { replyFor, pickedScreenshots } from "../script.js";

// react-native-worklets
export const scheduleOnRN = (fn, ...args) => fn(...args);
// react-native-safe-area-context (iPhone with a Dynamic Island)
export const useSafeAreaInsets = () => ({ top: 59, bottom: 34, left: 0, right: 0 });
// react-native-keyboard-controller
export const KeyboardAvoidingView = ({ behavior, ...p }) => <View {...p} />;
export const useReanimatedKeyboardAnimation = () => ({ progress: { value: 0 } });
// expo-router
export const router = {
  push: (to) => window.demo.navigate(to),
  back: () => window.demo.show("journey", "pop"),
  replace: () => {},
  canGoBack: () => true,
};
// eslint-disable-next-line react-hooks/exhaustive-deps
export const useFocusEffect = (fn) => useEffect(() => fn(), []);
export const Redirect = () => null;
// expo-image
export const Image = ({ contentFit, ...p }) => <RNImage resizeMode={contentFit} {...p} />;
// expo-image-picker
export const requestMediaLibraryPermissionsAsync = async () => ({ granted: true });
export const launchImageLibraryAsync = async () => ({
  canceled: false,
  assets: pickedScreenshots().map((uri) => ({ uri })),
});
// convex/react and the backend: no network, scripted replies
export const api = { chat: { reply: "reply", analyzeTextSamples: "analyze" } };
export const useAction = (name) => (name === "reply" ? async (args) => replyFor(args) : async () => null);
// @/lib/purchases
export const useIsPro = () => true;
export const usePurchases = () => ({ presentPaywall: async () => true, isConfigured: true });
// @/lib/storage
const memory = new Map();
export const getItem = (k) => memory.get(k) ?? null;
export const setItem = (k, v) => void memory.set(k, v);
export const removeItem = (k) => void memory.delete(k);
// @/components/icon
export const Icon = ({ name, size }) => <Ionicons name={name} size={size} color="#14131a" />;
// ../ocr: ML Kit is native, and the demo's screenshots have no text in them
export const extractTheirMessages = async () => [];
// ../chat-timing: the app waits 7 to 10 seconds before "typing". Nobody would watch that.
export const readingDelayMs = () => 650;
export const typingDurationMs = (reply) => Math.min(1900, Math.max(900, reply.length * 16));
