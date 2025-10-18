import { Text, View } from "react-native";
import Button from "@/components/Button";
import "./index.css";
import { Link } from "expo-router";

export default function Index() {
  return (
    <View     >
      <div className="container">
        <div className="button-container">
       <Button user_name="Test"/>
        <Button />
        <Button />
      
      </div>
      <Link href="sites/coffee">About</Link>
      <Text>Edit app/index.tsx to edit this screen.</Text>
      </div>
    </View>
  );
}
