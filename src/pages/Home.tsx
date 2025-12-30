import { t } from "@/i18n";

export function Home() {
  return (
    <div>
      <h1>{t("common.appName")}</h1>
      <p>{t("home.welcome")}</p>
    </div>
  );
}

