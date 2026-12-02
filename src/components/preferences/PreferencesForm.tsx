"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import { preferencesSchema, type Preferences } from "@/lib/schemas/preferences";
import { supportFormLabels, themeLabels, voivodeships } from "@/lib/labels";
import Field from "@/components/form/Field";
import TriStateField from "@/components/preferences/TriStateField";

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

const input = "border p-1";

export default function PreferencesForm({ initial }: { initial: Preferences | null }) {
  const queryClient = useQueryClient();

  const form = useForm<Preferences>({
    resolver: zodResolver(preferencesSchema),
    defaultValues: initial ?? defaults,
  });
  const { register, handleSubmit, formState: { errors } } = form;

  const alreadyStarted = useWatch({ control: form.control, name: "alreadyStarted" });

  const save = useMutation({
    mutationFn: (values: Preferences) => api.preferences.save(values),
    onSuccess: (data) => queryClient.setQueryData(queryKeys.preferences.all, data),
  });

  return (
    <form
      onSubmit={handleSubmit((values) => save.mutate(values))}
      className="flex max-w-xl flex-col gap-4"
    >
      <h1 className="text-2xl font-bold">Preferencje</h1>
      <p className="text-sm text-gray-600">
        Na tej podstawie sprawdzimy, do których naborów się kwalifikujesz. Jeśli czegoś nie
        wiesz, zaznacz „Nie wiem” – uzupełnisz to później.
      </p>

      <h2 className="mt-2 font-semibold">Twój projekt</h2>

      <Field label="Czego dotyczy projekt? (opcjonalnie)" error={errors.projectDescription?.message}>
        <textarea rows={4} className={input} {...register("projectDescription")} />
      </Field>

      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium">Obszary projektu</legend>
        {Object.entries(themeLabels).map(([value, label]) => (
          <label key={value} className="flex items-center gap-2">
            <input type="checkbox" value={value} {...register("themes")} />
            {label}
          </label>
        ))}
        {errors.themes && <span className="text-sm text-red-600">{errors.themes.message}</span>}
      </fieldset>

      <Field
        label="Województwo realizacji projektu"
        hint="Może być inne niż siedziba firmy."
        error={errors.projectVoivodeship?.message}
      >
        <select className={input} {...register("projectVoivodeship")}>
          <option value="">— wybierz —</option>
          {voivodeships.map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </Field>

      <div className="flex gap-3">
        <Field label="Kwota od (PLN)" error={errors.amountMinPln?.message}>
          <input type="number" className={input}
            {...register("amountMinPln", { setValueAs: toNumber })} />
        </Field>
        <Field label="Kwota do (PLN)" error={errors.amountMaxPln?.message}>
          <input type="number" className={input}
            {...register("amountMaxPln", { setValueAs: toNumber })} />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-1">
        <legend className="text-sm font-medium">Interesujące formy wsparcia</legend>
        <p className="text-xs text-gray-500">Nic nie zaznaczone = wszystkie.</p>
        {Object.entries(supportFormLabels).map(([value, label]) => (
          <label key={value} className="flex items-center gap-2">
            <input type="checkbox" value={value} {...register("supportForms")} />
            {label}
          </label>
        ))}
      </fieldset>

      <TriStateField
        label="Czy projekt już się rozpoczął?"
        hint="Np. podpisane umowy, zamówienia, rozpoczęte prace."
        registration={register("alreadyStarted")}
        error={errors.alreadyStarted?.message}
      />
      {alreadyStarted === "YES" ? (
        <p className="rounded bg-yellow-100 p-2 text-sm">
          Uwaga: w wielu naborach rozpoczęcie projektu przed złożeniem wniosku wyklucza
          dofinansowanie.
        </p>
      ) : (
        <Field label="Planowany start projektu (opcjonalnie)" error={errors.plannedStartDate?.message}>
          <input type="date" className={input} {...register("plannedStartDate")} />
        </Field>
      )}

      <Field
        label="Jaki wkład własny możesz pokryć? (%, opcjonalnie)"
        error={errors.ownContributionPercent?.message}
      >
        <input type="number" className={input}
          {...register("ownContributionPercent", { setValueAs: toNumber })} />
      </Field>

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

      <h2 className="mt-2 font-semibold">Sytuacja firmy</h2>

      <Field
        label="Pomoc de minimis z ostatnich 3 lat (EUR, opcjonalnie)"
        hint="Limit to 300 000 EUR. Kwotę znajdziesz w zaświadczeniach o pomocy de minimis."
        error={errors.deMinimisLast3YearsEur?.message}
      >
        <input type="number" className={input}
          {...register("deMinimisLast3YearsEur", { setValueAs: toNumber })} />
      </Field>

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

      <button type="submit" className="self-start border px-3 py-1" disabled={save.isPending}>
        {save.isPending ? "Zapisuję…" : "Zapisz preferencje"}
      </button>

      {save.isError && <p className="text-red-600">{save.error.message}</p>}
      {save.isSuccess && (
        <div>
          <p className="text-green-700">Zapisano. Wysłane dane:</p>
          <pre className="text-xs">{JSON.stringify(save.variables, null, 2)}</pre>
        </div>
      )}
    </form>
  );
}