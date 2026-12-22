import { Text } from "react-native";
import glyphs from "@react-native-vector-icons/lucide/glyphmaps/Lucide.json";
export default ({ name, size, color }) => (
  <Text style={{ fontFamily: "Lucide", fontSize: size, lineHeight: size, color }}>
    {String.fromCodePoint(glyphs[name])}
  </Text>
);
