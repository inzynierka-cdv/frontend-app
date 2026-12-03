"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { preferencesSchema, type Preferences } from "@/lib/schemas/preferences";
import { supportFormLabels, themeLabels, voivodeships } from "@/lib/labels";
import Field, { FieldSet } from "@/components/form/Field";
import { formatInputAmount } from "@/components/form/amount";
import FormSection from "@/components/form/FormSection";
import SubmittedData from "@/components/form/SubmittedData";
import TriStateField from "@/components/preferences/TriStateField";
import PageHeader from "@/components/ui/PageHeader";
import { Input, Select, Textarea } from "@/components/ui/controls";
import { ChoiceChip } from "@/components/ui/choice";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";

const defaults: Preferences = {
  projectDescription: "",
  themes: [],
  projectVoivodeship: "",
  amountMinPln: undefined,
  amountMaxPln: undefined,
  supportForms: [],
  alreadyStarted: "UNKNOWN",
  plannedStartDate: "",
  ownContributionPercent: undefined,
  vatRecoverable: "UNKNOWN",
  otherPublicAidSameCosts: "UNKNOWN",
  deMinimisLast3YearsEur: undefined,
  inDifficulty: "UNKNOWN",
  recoveryOrderPending: "UNKNOWN",
  taxOrZusArrears: "UNKNOWN",
  sanctionsLinks: "UNKNOWN",
};

const toNumber = (value: string) => (value === "" ? undefined : Number(value));

const rows =
  "flex flex-col divide-y divide-line-soft [&>*]:py-6 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";

const chips = "grid gap-2 sm:grid-cols-2 xl:grid-cols-3";

export default function PreferencesForm({ initial }: { initial: Preferences | null }) {
  const queryClient = useQueryClient();

  const form = useForm<Preferences>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: initial ?? defaults,
  });
  const { register, handleSubmit, formState: { errors } } = form;

  const alreadyStarted = useWatch({ control: form.control, name: "alreadyStarted" });
  const [amountMin, amountMax, deMinimis] = useWatch({
    control: form.control,
    name: ["amountMinPln", "amountMaxPln", "deMinimisLast3YearsEur"],
  });

  const save = useMutation({
    mutationFn: (values: Preferences) => api.preferences.save(values),
    onSuccess: (data) => queryClient.setQueryData(queryKeys.preferences.all, data),
  });

  return (
    <form onSubmit={handleSubmit((values) => save.mutate(values))}>
      <PageHeader
        title="Preferencje"
        description="Na tej podstawie sprawdzimy, do których naborów się kwalifikujesz. Jeśli czegoś nie wiesz, zaznacz „Nie wiem” – uzupełnisz to później."
      />

      <FormSection title="Twój projekt" description="Czego dotyczy projekt i gdzie będzie realizowany.">
        <div className={rows}>
          <Field
            label="Czego dotyczy projekt? (opcjonalnie)"
            hint="Kilka zdań wystarczy – do 2000 znaków."
            error={errors.projectDescription?.message}
          >
            <Textarea rows={4} {...register("projectDescription")} />
          </Field>

          <FieldSet legend="Obszary projektu" error={errors.themes?.message}>
            <div className={chips}>
              {Object.entries(themeLabels).map(([value, label]) => (
                <ChoiceChip key={value} value={value} label={label} {...register("themes")} />
              ))}
            </div>
          </FieldSet>

          <div>
            <Field
              label="Województwo realizacji projektu"
              className="sm:max-w-sm"
              hint="Może być inne niż siedziba firmy."
              error={errors.projectVoivodeship?.message}
            >
              <Select {...register("projectVoivodeship")}>
                <option value="">— wybierz —</option>
                {voivodeships.map((v) => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Finansowanie i termin"
        description="Ile potrzebujesz, w jakiej formie i kiedy chcesz zacząć."
      >
        <div className={rows}>
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Field
              label="Kwota od (opcjonalnie)"
              note={formatInputAmount(amountMin, "PLN")}
              error={errors.amountMinPln?.message}
            >
              <Input type="number" suffix="PLN" {...register("amountMinPln", { setValueAs: toNumber })} />
            </Field>
            <Field
              label="Kwota do (opcjonalnie)"
              note={formatInputAmount(amountMax, "PLN")}
              error={errors.amountMaxPln?.message}
            >
              <Input type="number" suffix="PLN" {...register("amountMaxPln", { setValueAs: toNumber })} />
            </Field>
          </div>

          <FieldSet legend="Interesujące formy wsparcia" hint="Nic nie zaznaczone = wszystkie.">
            <div className={chips}>
              {Object.entries(supportFormLabels).map(([value, label]) => (
                <ChoiceChip key={value} value={value} label={label} {...register("supportForms")} />
              ))}
            </div>
          </FieldSet>

          <div className="flex flex-col gap-4">
            <TriStateField
              label="Czy projekt już się rozpoczął?"
              hint="Np. podpisane umowy, zamówienia, rozpoczęte prace."
              registration={register("alreadyStarted")}
              error={errors.alreadyStarted?.message}
            />
            {alreadyStarted === "YES" ? (
              <Alert tone="warning" title="Uwaga">
                W wielu naborach rozpoczęcie projektu przed złożeniem wniosku wyklucza dofinansowanie.
              </Alert>
            ) : (
              <div>
                <Field
                  label="Planowany start projektu (opcjonalnie)"
                  className="sm:max-w-xs"
                  error={errors.plannedStartDate?.message}
                >
                  <Input type="date" {...register("plannedStartDate")} />
                </Field>
              </div>
            )}
          </div>

          <div>
            <Field
              label="Jaki wkład własny możesz pokryć? (opcjonalnie)"
              className="sm:max-w-xs"
              error={errors.ownContributionPercent?.message}
            >
              <Input
                type="number"
                suffix="%"
                {...register("ownContributionPercent", { setValueAs: toNumber })}
              />
            </Field>
          </div>

          <TriStateField
            label="Czy możesz odzyskać VAT od kosztów projektu?"
            registration={register("vatRecoverable")}
            error={errors.vatRecoverable?.message}
          />
          <TriStateField
            label="Czy na te same koszty dostajesz już inną pomoc publiczną?"
            registration={register("otherPublicAidSameCosts")}
            error={errors.otherPublicAidSameCosts?.message}
          />
        </div>
      </FormSection>

      <FormSection
        title="Sytuacja firmy"
        description="Warunki, które w regulaminach naborów często wykluczają z udziału."
      >
        <div className={rows}>
          <div>
            <Field
              label="Pomoc de minimis z ostatnich 3 lat (opcjonalnie)"
              className="sm:max-w-sm"
              hint="Limit to 300 000 EUR. Kwotę znajdziesz w zaświadczeniach o pomocy de minimis."
              note={formatInputAmount(deMinimis, "EUR")}
              error={errors.deMinimisLast3YearsEur?.message}
            >
              <Input
                type="number"
                suffix="EUR"
                {...register("deMinimisLast3YearsEur", { setValueAs: toNumber })}
              />
            </Field>
          </div>

          <TriStateField
            label="Czy firma jest w trudnej sytuacji finansowej?"
            hint="Np. straciła ponad połowę kapitału albo toczy się postępowanie upadłościowe."
            registration={register("inDifficulty")}
            error={errors.inDifficulty?.message}
          />
          <TriStateField
            label="Czy ciąży na firmie nakaz zwrotu pomocy publicznej?"
            registration={register("recoveryOrderPending")}
            error={errors.recoveryOrderPending?.message}
          />
          <TriStateField
            label="Czy firma zalega z podatkami lub składkami ZUS?"
            registration={register("taxOrZusArrears")}
            error={errors.taxOrZusArrears?.message}
          />
          <TriStateField
            label="Czy firma ma powiązania z podmiotami objętymi sankcjami (Rosja, Białoruś)?"
            registration={register("sanctionsLinks")}
            error={errors.sanctionsLinks?.message}
          />
        </div>
      </FormSection>

      <div className="flex flex-col gap-4 border-t border-line pt-6 lg:pl-[calc(16rem+2.5rem)]">
        {save.isError && (
          <Alert tone="danger" title="Nie udało się zapisać preferencji">
            {save.error.message}
          </Alert>
        )}
        {save.isSuccess && (
          <Alert tone="success" title="Zapisano preferencje">
            <SubmittedData data={save.variables} />
          </Alert>
        )}
        <div>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Zapisuję…" : "Zapisz preferencje"}
          </Button>
        </div>
      </div>
    </form>
  );
}
