import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import Section from "@/components/ui/Section";
import FinanceCalculator from "@/components/finance/FinanceCalculator";
import { getServerDictionary } from "@/lib/i18n/server";
import { IMAGES } from "@/lib/images";

export const metadata: Metadata = {
  title: "Finance Calculator",
  description: "Estimate your monthly payments for any MHERO model.",
};

export default async function FinanceCalculatorPage(props: { searchParams: Promise<{ model?: string }> }) {
  const searchParams = await props.searchParams;
  const { dict } = await getServerDictionary();

  return (
    <>
      <PageHero
        compact
        title={dict.finance.title}
        description={dict.finance.description}
        image={IMAGES.models.cabinPremium}
        imageLabel="MHERO finance calculator"
      />
      <Section>
        <FinanceCalculator initialSlug={searchParams.model} />
      </Section>
    </>
  );
}
