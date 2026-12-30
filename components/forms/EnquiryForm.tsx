"use client";

import { useForm } from "react-hook-form";
import { useLocalizedResolver } from "@/lib/forms/localizedResolver";
import { z } from "zod";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FormField } from "@/components/forms/TestDriveForm";
import PhoneField from "@/components/forms/PhoneField";
import Recaptcha from "@/components/forms/Recaptcha";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { SHOWROOMS } from "@/lib/showrooms";

const required = z.string().trim().min(1, "Required");

// Same fields as the Contact Us form.
const schema = z.object({
  title: required,
  firstName: required,
  lastName: required,
  email: z.string().trim().email("Please enter a valid email"),
  dialCode: z.string(),
  phone: required.refine((v) => /^[\d\s-]{6,15}$/.test(v), "Please enter a valid phone number"),
  model: required,
  location: required,
  message: required,
});

type FormValues = z.infer<typeof schema>;

export default function EnquiryForm({ model }: { model: string }) {
  const { locale, dict } = useLocale();
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [captchaToken, setCaptchaToken] = useState("");
  const resolver = useLocalizedResolver(schema);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<FormValues>({
    resolver,
    defaultValues: {
      title: "",
      firstName: "",
      lastName: "",
      email: "",
      dialCode: "+971",
      phone: "",
      model,
      location: "",
      message: "",
    },
  });

  const titles = [
    { value: "mr", label: dict.forms.titleMr },
    { value: "mrs", label: dict.forms.titleMrs },
    { value: "ms", label: dict.forms.titleMs },
    { value: "dr", label: dict.forms.titleDr },
  ];
  const cityLabels: Record<string, string> = {
    abuDhabi: dict.contact.locationAbuDhabi,
    dubai: dict.contact.locationDubai,
  };
  const locations = SHOWROOMS.map((l) => ({
    value: l.formValue,
    label: cityLabels[l.id] ?? dict.showrooms.locations[l.id].name,
  }));

  const onSubmit = async () => {
    if (!captchaToken) return;
    await new Promise((r) => setTimeout(r, 600));
    setSubmitted(true);
    setCaptchaToken("");
    reset();
  };

  const close = () => {
    setOpen(false);
    setSubmitted(false);
    setCaptchaToken("");
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-outline-light w-full">
        {dict.common.enquireNow}
      </button>

      {/* Rendered on <body>: the sticky price card would otherwise trap it under the navbar. */}
      {mounted && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Enquire about ${model}`}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="max-h-full w-full max-w-[626px] overflow-y-auto border border-white/10 bg-mhero-charcoal p-4 sm:p-8 text-white"
            >
              <div className="flex items-center justify-between">
                <h3 className="heading-4">
                  {locale === "ar" ? `استفسار — ${model}` : `Enquire — ${model}`}
                </h3>
                <button onClick={close} aria-label="Close" className="text-white/50 hover:text-white">
                  ✕
                </button>
              </div>

              {submitted ? (
                <div className="mt-6 text-center">
                  <p className="text-white/70">{dict.forms.submittedThankYou}</p>
                  <button onClick={close} className="btn-primary mt-6 w-full">
                    {dict.nav.close}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label={dict.forms.title} required error={errors.title?.message}>
                      <select className="input-field" autoComplete="honorific-prefix" {...register("title")}>
                        <option value="">—</option>
                        {titles.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label={dict.forms.firstName} required error={errors.firstName?.message}>
                      <input className="input-field" autoComplete="given-name" {...register("firstName")} />
                    </FormField>
                    <FormField label={dict.forms.lastName} required error={errors.lastName?.message}>
                      <input className="input-field" autoComplete="family-name" {...register("lastName")} />
                    </FormField>
                    <FormField label={dict.forms.emailAddress} required error={errors.email?.message}>
                      <input className="input-field" type="email" autoComplete="email" {...register("email")} />
                    </FormField>
                    <FormField label={dict.forms.phoneNumber} required error={errors.phone?.message}>
                      <PhoneField
                        dark
                        dialCode={watch("dialCode")}
                        dialCodeLabel={dict.contact.countryCode}
                        dialCodeProps={register("dialCode")}
                        aria-label={dict.forms.phoneNumber}
                        placeholder="050 123 4567"
                        {...register("phone")}
                      />
                    </FormField>
                    <FormField label={dict.contact.model} required error={errors.model?.message}>
                      <input className="input-field" readOnly {...register("model")} />
                    </FormField>
                    <FormField label={dict.contact.location} required error={errors.location?.message}>
                      <select className="input-field" {...register("location")}>
                        <option value="">{dict.forms.selectLocation}</option>
                        {locations.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </FormField>
                  </div>
                  <FormField label={dict.forms.message} required error={errors.message?.message}>
                    <textarea className="input-field resize-y" rows={3} {...register("message")} />
                  </FormField>
                  <Recaptcha onChange={setCaptchaToken} />
                  <button
                    type="submit"
                    disabled={isSubmitting || !captchaToken}
                    className="btn-primary w-full disabled:pointer-events-none disabled:border-mhero-fog disabled:bg-mhero-fog disabled:text-mhero-ash"
                  >
                    {isSubmitting ? dict.forms.sending : dict.common.enquireNow}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body
      )}
    </>
  );
}
