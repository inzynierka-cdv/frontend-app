"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import type { ProjectSuggestion } from "@/api/clients/preferences";
import { preferencesSchema, projectDetailDefaults, type Preferences } from "@/lib/schemas/preferences";
import {
  costTypeLabels,
  partnersLabels,
  rdScopeLabels,
  specialisationLabels,
  supportFormLabels,
  themeLabels,
  voivodeships,
} from "@/lib/labels";
import Field, { FieldSet } from "@/components/form/Field";
import { formatInputAmount } from "@/components/form/amount";
import FormSection from "@/components/form/FormSection";
import SubmittedData from "@/components/form/SubmittedData";
import TerytPicker from "@/components/form/TerytPicker";
import ProjectSuggestions from "@/components/preferences/ProjectSuggestions";
import TriStateField from "@/components/preferences/TriStateField";
import { applySuggestion } from "@/components/preferences/applySuggestion";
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
  ...projectDetailDefaults,
};

// Lines of business where calls for farmers apply
const FARMING = ["AGRICULTURE", "LIVESTOCK"];

const toNumber = (value: string) => (value === "" ? undefined : Number(value));

const rows =
  "flex flex-col divide-y divide-line-soft [&>*]:py-6 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0";

const chips = "grid gap-2 sm:grid-cols-2 xl:grid-cols-3";

export default function PreferencesForm({ initial }: { initial: Preferences | null }) {
  const queryClient = useQueryClient();

  const form = useForm<Preferences>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: initial ? { ...defaults, ...initial } : defaults,
  });
  const { register, handleSubmit, formState: { errors } } = form;

  const company = useQuery({ queryKey: queryKeys.companies.me, queryFn: () => api.companies.get() });

  const [alreadyStarted, description, projectTeryt, rdScope, partners, farmer] = useWatch({
    control: form.control,
    name: ["alreadyStarted", "projectDescription", "projectTeryt", "rdScope", "partners", "farmer"],
  });
  const [amountMin, amountMax, deMinimis, totalCost] = useWatch({
    control: form.control,
    name: ["amountMinPln", "amountMaxPln", "deMinimisLast3YearsEur", "projectTotalCostPln"],
  });

  const farming = (company.data?.activityProfiles ?? []).some((p) => FARMING.includes(p));
  const showFarmer = farming || farmer !== "UNKNOWN";

  function acceptSuggestion(suggestion: ProjectSuggestion) {
    const next = applySuggestion(form.getValues(), suggestion);
    for (const key of ["themes", "costTypes", "specialisations", "rdScope"] as const) {
      form.setValue(key, next[key] as never, { shouldDirty: true, shouldValidate: key === "themes" });
    }
  }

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
          <div className="flex flex-col gap-3">
            <Field
              label="Czego dotyczy projekt? (opcjonalnie)"
              hint="Kilka zdań wystarczy – do 2000 znaków."
              error={errors.projectDescription?.message}
            >
              <Textarea rows={4} {...register("projectDescription")} />
            </Field>
            <ProjectSuggestions description={description ?? ""} onAccept={acceptSuggestion} />
          </div>

          <FieldSet legend="Obszary projektu" error={errors.themes?.message}>
            <div className={chips}>
              {Object.entries(themeLabels).map(([value, label]) => (
                <ChoiceChip key={value} value={value} label={label} {...register("themes")} />
              ))}
            </div>
          </FieldSet>

          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Field
              label="Województwo realizacji projektu"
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
            <Field
              label="PKD projektu (opcjonalnie)"
              hint="Puste = główne PKD firmy."
              why="Nabory często wykluczają wybrane branże, np. produkcję tytoniu czy hazard. Sprawdzamy PKD działalności, której dotyczy projekt."
              error={errors.projectPkd?.message}
            >
              <Input placeholder="np. 62.01.Z" {...register("projectPkd")} />
            </Field>
          </div>

          <Field
            label="Gmina realizacji projektu (opcjonalnie)"
            hint="Puste = gmina siedziby firmy."
            why="Część naborów jest tylko dla wybranych powiatów lub gmin, np. obszarów Sprawiedliwej Transformacji. Od gminy zależy też maksymalna intensywność pomocy regionalnej."
            error={errors.projectTeryt?.message}
          >
            <TerytPicker
              value={projectTeryt ?? ""}
              emptyLabel="siedziba firmy"
              onChange={(code) => form.setValue("projectTeryt", code, { shouldDirty: true, shouldValidate: true })}
            />
          </Field>

          <FieldSet
            legend="Na co wydasz pieniądze (opcjonalnie)"
            hint="Nabór finansuje tylko wybrane rodzaje wydatków – te, które pasują, podniosą nabór na liście."
            error={errors.costTypes?.message}
          >
            <div className={chips}>
              {Object.entries(costTypeLabels).map(([value, label]) => (
                <ChoiceChip key={value} value={value} label={label} {...register("costTypes")} />
              ))}
            </div>
          </FieldSet>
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

          <div>
            <Field
              label="Koszty kwalifikowalne projektu (opcjonalnie)"
              className="sm:max-w-sm"
              hint="Cały budżet projektu, nie tylko dotacja."
              why="Nabory mają minimalną i maksymalną wartość projektu. Z kosztów i intensywności pomocy policzymy też, ile dofinansowania możesz dostać."
              note={formatInputAmount(totalCost, "PLN")}
              error={errors.projectTotalCostPln?.message}
            >
              <Input type="number" suffix="PLN" {...register("projectTotalCostPln", { setValueAs: toNumber })} />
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
        title="Innowacyjność i partnerzy"
        description="Wiele naborów wymaga prac B+R, konsorcjum albo zgodności z inteligentną specjalizacją. Wszystko opcjonalne."
      >
        <div className={rows}>
          <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <Field label="Prace badawczo-rozwojowe (opcjonalnie)" error={errors.rdScope?.message}>
              <Select {...register("rdScope")}>
                <option value="">— nie wiem —</option>
                {Object.entries(rdScopeLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
            </Field>
            {(rdScope === "RD_WORKS" || rdScope === "RD_IMPLEMENTATION") && (
              <Field
                label="Poziom gotowości technologicznej TRL (opcjonalnie)"
                hint="Od 1 (badania podstawowe) do 9 (gotowy produkt)."
                why="Nabory B+R często wymagają, by technologia miała co najmniej określony poziom TRL."
                error={errors.trl?.message}
              >
                <Input type="number" min={1} max={9} {...register("trl", { setValueAs: toNumber })} />
              </Field>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <Field
              label="Z kim realizujesz projekt? (opcjonalnie)"
              className="sm:max-w-sm"
              error={errors.partners?.message}
            >
              <Select {...register("partners")}>
                <option value="">— nie wiem —</option>
                {Object.entries(partnersLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </Select>
            </Field>
            {partners !== "NO" && (
              <TriStateField
                label="Czy wśród partnerów będzie uczelnia lub instytut badawczy?"
                registration={register("researchPartner")}
                error={errors.researchPartner?.message}
              />
            )}
          </div>

          <FieldSet
            legend="Krajowe inteligentne specjalizacje (opcjonalnie)"
            hint="Zaznacz KIS, w które wpisuje się projekt. Nabory B+R i innowacyjne często tego wymagają."
            error={errors.specialisations?.message}
          >
            <div className={chips}>
              {Object.entries(specialisationLabels).map(([value, label]) => (
                <ChoiceChip key={value} value={value} label={`${value}: ${label}`} {...register("specialisations")} />
              ))}
            </div>
          </FieldSet>

          <TriStateField
            label="Czy projekt wpisuje się w regionalną inteligentną specjalizację (RIS) województwa realizacji?"
            hint="Listę RIS znajdziesz w strategii innowacji województwa."
            registration={register("risFit")}
            error={errors.risFit?.message}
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
              hint="Limit to 300 000 EUR. Kwotę znajdziesz w zaświadczeniach o pomocy de minimis."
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

          {showFarmer && (
            <TriStateField
              label="Czy jesteś rolnikiem prowadzącym gospodarstwo rolne?"
              hint="Część naborów jest tylko dla rolników, np. z ubezpieczeniem w KRUS lub numerem producenta rolnego."
              registration={register("farmer")}
              error={errors.farmer?.message}
            />
          )}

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
