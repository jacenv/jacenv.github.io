// The app targets iOS, so pick its iOS fonts and use a thinner hairline than react-native-web's 1px.
import { StyleSheet as Base } from "react-native-web";
export * from "react-native-web";
export const Platform = { OS: "ios", select: (o) => o.ios ?? o.default };
export const StyleSheet = Object.assign(Object.create(Base), Base, {
  hairlineWidth: 0.6,
  create: Base.create,
  flatten: Base.flatten,
});
