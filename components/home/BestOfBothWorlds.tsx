"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Section from "@/components/ui/Section";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { IMAGES } from "@/lib/images";

const carImages: Record<string, string> = {
  "mhero-1": IMAGES.root.bestOfBothMhero1,
  "mhero-2": IMAGES.models.mhero2BestOfBoth,
};

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2.5 text-sm font-medium transition-colors ${
        active ? "bg-[#d9d9d9] text-mhero-black" : "text-white hover:text-white/80"
      }`}
      style={{
        borderBottom: active ? "2px solid #8fb5a6" : "2px solid rgba(143,181,166,0.5)",
      }}
    >
      {children}
    </button>
  );
}

export default function BestOfBothWorlds() {
  const { dict } = useLocale();
  const [carIndex, setCarIndex] = useState(0);
  const [specIndex, setSpecIndex] = useState(0);

  const cars = [
    {
      slug: "mhero-1",
      name: "MHERO I",
      specs: [
        { label: dict.home.bestOfBoth.maxPower, value: "805 HP" },
        { label: dict.home.bestOfBoth.combinedRange, value: "834 KM" },
        { label: dict.home.bestOfBoth.torque, value: "1,050 NM" },
      ],
    },
    {
      slug: "mhero-2",
      name: "MHERO II",
      specs: [
        { label: dict.home.bestOfBoth.maxPower, value: "677 HP" },
        { label: dict.home.bestOfBoth.combinedRange, value: "1,300 KM" },
        { label: dict.home.bestOfBoth.torque, value: "848 NM" },
      ],
    },
  ];

  const car = cars[carIndex];
  const spec = car.specs[specIndex];

  return (
    <Section
      light={false}
      eyebrow={dict.home.rangeEyebrow}
      title={dict.home.bestOfBothTitle}
    >
      {/* Car select */}
      <div className="flex justify-center gap-1">
        {cars.map((c, i) => (
          <TabButton
            key={c.slug}
            active={i === carIndex}
            onClick={() => {
              setCarIndex(i);
              setSpecIndex(0);
            }}
          >
            {c.name}
          </TabButton>
        ))}
      </div>

      {/* Car image with highlighted spec callout */}
      <Link
        href={`/models/${car.slug}`}
        className="full-bleed group relative mt-6 block overflow-hidden"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-mhero-black sm:aspect-[16/9] max-h-[max(160px,calc(100dvh-21rem))] lg:aspect-[24/9]">
          <AnimatePresence mode="wait">
            <motion.div
              key={car.slug}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              {/* Only the top 84% of each photo is shown: it holds the whole car and
                  leaves out the caption baked into the MHERO II image. On stages wider
                  than the photo, it sits centred on the section background. */}
              <div className="absolute inset-0 transition-transform duration-700 ease-premium group-hover:scale-105">
                <div className="absolute left-1/2 top-0 aspect-[16/9] h-[119%] -translate-x-1/2">
                  <Image
                    src={carImages[car.slug]}
                    alt={car.name}
                    fill
                    sizes="100vw"
                    className="object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/0 to-black/10" />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-x-0 top-3 flex justify-center text-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${car.slug}-${spec.label}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="text-xs font-semibold uppercase tracking-widest2 text-white/90 [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]">
                  {spec.label}
                </p>
                <p className="mt-1 text-xl font-extrabold text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.5)] sm:text-2xl md:text-3xl">
                  {spec.value}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </Link>

      {/* Spec select */}
      <div className="mt-4 flex justify-center gap-1">
        {car.specs.map((s, i) => (
          <TabButton key={s.label} active={i === specIndex} onClick={() => setSpecIndex(i)}>
            {s.label}
          </TabButton>
        ))}
      </div>
    </Section>
  );
}
