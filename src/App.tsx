import "./fabric.css";
import { Globe } from "./components/globe";

export default function App() {
  return (
    <main className="stage">
      <Globe defaultValue="BR" />
    </main>
  );
}
