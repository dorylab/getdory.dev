import LangSqlClientPage, {
  generateMetadata as generateLangMetadata,
} from "../../[lang]/sql-client/page";

export function generateMetadata() {
  return generateLangMetadata({ params: Promise.resolve({ lang: "en" }) });
}

export default function SqlClientPage() {
  return <LangSqlClientPage params={Promise.resolve({ lang: "en" })} />;
}
