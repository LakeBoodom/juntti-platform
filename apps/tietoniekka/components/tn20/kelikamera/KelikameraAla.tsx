// KELIKAMERAN TULOSSIVUN JATKO: yhteinen suosittelumalli (30.12.2026), kelikameran rivi lib/suositukset/pelienJatko.ts.
// Kameran kunnan visa on tuloksen omana nappina (KelikameraClient).
import PelinJalkeen from "@/components/tn20/jatko/PelinJalkeen";

export default function KelikameraAla() {
  return <PelinJalkeen peli="kartta:kelikamera" />;
}
