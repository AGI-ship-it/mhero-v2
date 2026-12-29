import { cookies } from "next/headers";
import { LOCALE_COOKIE, Locale, getDictionary } from "./index";

export async function getServerLocale(): Promise<Locale> {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  return stored === "ar" ? "ar" : "en";
}

export async function getServerDictionary() {
  const locale = await getServerLocale();
  return { locale, dict: getDictionary(locale) };
}
