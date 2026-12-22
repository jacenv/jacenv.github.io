import { Text } from "react-native";
import glyphs from "@react-native-vector-icons/ionicons/glyphmaps/Ionicons.json";
export default ({ name, size, color }) => (
  <Text style={{ fontFamily: "Ionicons", fontSize: size, lineHeight: size, color }}>
    {String.fromCodePoint(glyphs[name])}
  </Text>
);
