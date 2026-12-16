"use client";

import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, queryKeys } from "@/api";
import type { CompanyProfile, CompanyRegistryMeta } from "@/api/clients/companies";
import { companySchema, identifierSchema, type CompanyInput, type SizeCategory } from "@/lib/schemas/company";
import { estimateSize } from "@/lib/companySize";
import { activityProfileLabels, legalFormLabels, sizeLabels, voivodeships } from "@/lib/labels";
import { applyServerErrors } from "@/lib/applyServerErrors";
import Field, { FieldSet } from "@/components/form/Field";
import { lookupErrorMessage } from "@/components/company/lookupError";
import { formatInputAmount } from "@/components/form/amount";
import FormSection from "@/components/form/FormSection";
import TerytPicker, { TerytName } from "@/components/form/TerytPicker";
import PageHeader from "@/components/ui/PageHeader";
import { Input, Select } from "@/components/ui/controls";
import { Checkbox, ChoiceChip } from "@/components/ui/choice";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Badge from "@/components/ui/Badge";

const emptyForm = {
  nip: "", name: "", regon: "", krs: "", street: "", postalCode: "",
  city: "", voivodeship: "", pkdMain: "", activityProfiles: [], startedOn: "", seatTeryt: "", hasLinkedEnterprises: false,
  linkedEnterprisesNote: "",
};

const emptyRegistry: CompanyRegistryMeta = {
  status: null,
  vatStatus: null,
  sources: [],
  fetchedAt: null,
};

function money(value: number) {
  return new Intl.NumberFormat("pl-PL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

function CompanySummary({ profile, onEdit }: { profile: CompanyProfile; onEdit: () => void }) {
  const address = [profile.street, `${profile.postalCode} ${profile.city}`, profile.voivodeship]
    .filter(Boolean)
    .join(", ");
  const profiles = profile.activityProfiles ?? [];
  const rows: [string, ReactNode][] = [
    ["Nazwa", profile.name],
    ["NIP", profile.nip],
    ["REGON", profile.regon || "—"],
    ["KRS", profile.krs || "—"],
    ["Forma prawna", legalFormLabels[profile.legalForm] ?? profile.legalForm],
    ["Data rozpoczęcia", profile.startedOn || "—"],
    ["Adres", address],
    ["Gmina siedziby", <TerytName key="seat" code={profile.seatTeryt} />],
    ["Główne PKD", profile.pkdMain],
    [
      "Profil działalności",
      profiles.length > 0 ? (
        <span className="flex flex-wrap gap-1.5">
          {profiles.map((code) => (
            <Badge key={code}>{activityProfileLabels[code] ?? code}</Badge>
          ))}
        </span>
      ) : (
        "— (wyliczymy z PKD)"
      ),
    ],
    ["Status w rejestrze", profile.status || "—"],
    ["Status VAT", profile.vatStatus || "—"],
    ["Zatrudnienie", String(profile.employees)],
    ["Obrót, ostatni rok", money(profile.turnoverEur)],
    ["Suma bilansowa, ostatni rok", money(profile.balanceSheetEur)],
    ["Obrót, rok wcześniejszy", money(profile.turnoverPrevEur)],
    ["Suma bilansowa, rok wcześniejszy", money(profile.balancePrevEur)],
    ["Powiązania", profile.hasLinkedEnterprises ? profile.linkedEnterprisesNote || "Tak" : "Nie"],
    ["Kategoria", sizeLabels[profile.sizeCategory as SizeCategory] ?? profile.sizeCategory],
  ];

  return (
    <>
      <PageHeader
        title="Moja firma"
        description="Dane zapisane przy koncie. W edycji możesz pobrać je ponownie z CEIDG lub KRS."
        actions={<Button onClick={onEdit}>Edytuj</Button>}
      />
      <div className="overflow-hidden rounded-card border border-line">
        <table className="w-full text-left text-sm">
          <tbody>
            {rows.map(([label, value]) => (
              <tr key={label} className="border-t border-line-soft first:border-t-0">
                <th scope="row" className="w-[40%] px-4 py-3 font-medium text-ink-muted sm:px-5">
                  {label}
                </th>
                <td className="px-4 py-3 text-ink sm:px-5">{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function InputWithAction({ action, ...props }: ComponentProps<typeof Input> & { action: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <Input {...props} />
      {action}
    </div>
  );
}

function cleanIdentifier(value: string): string {
  return value.replace(/[\s-]/g, "");
}

export default function CompanyPage() {
  const [editing, setEditing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const [registry, setRegistry] = useState<CompanyRegistryMeta>({
    status: null,
    vatStatus: null,
    sources: [],
    fetchedAt: null,
  });
  const queryClient = useQueryClient();

  const form = useForm<CompanyInput>({
    resolver: zodResolver(companySchema),
    defaultValues: emptyForm,
  });
  const { register, handleSubmit, formState: { errors } } = form;

  const saved = useQuery({
    queryKey: queryKeys.companies.me,
    queryFn: () => api.companies.get(),
  });

  const [syncedData, setSyncedData] = useState<CompanyProfile | null | undefined>(undefined);
  if (saved.data !== syncedData) {
    setSyncedData(saved.data);
    if (saved.data) {
      const { status, vatStatus, sources, fetchedAt } = saved.data;
      setRegistry({ status, vatStatus, sources, fetchedAt });
      setShowDetails(true);
    }
  }

  useEffect(() => {
    if (!saved.data) return;
    const { status, vatStatus, sources, fetchedAt, sizeCategory, ...values } = saved.data;
    void [status, vatStatus, sources, fetchedAt, sizeCategory];
    form.reset(values);
  }, [form, saved.data]);

  const lookup = useMutation({
    mutationFn: (id: string) => api.companies.lookup(id),
    onSuccess: (result) => {
      form.reset({ ...form.getValues(), ...result.prefill });
      setRegistry(result.registry);
      setShowDetails(true);
    },
  });

  function handleLookup() {
    const cleaned = cleanIdentifier(identifier);
    const result = identifierSchema.safeParse(cleaned);
    if (!result.success) {
      setIdentifierError(result.error.issues[0].message);
      return;
    }
    setIdentifierError(null);
    lookup.mutate(result.data);
  }

  function enterManually() {
    const cleaned = cleanIdentifier(identifier);
    if (/^\d{10}$/.test(cleaned)) form.setValue("nip", cleaned);
    if (/^(\d{9}|\d{14})$/.test(cleaned)) form.setValue("regon", cleaned);
    setShowDetails(true);
  }

  const createCompany = useMutation({
    mutationFn: (values: CompanyInput) => api.companies.save({ ...values, ...registry }),
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.companies.me, profile);
      setEditing(false);
    },
    onError: (error) => applyServerErrors(error, form.setError),
  });

  const clearCompany = useMutation({
    mutationFn: () => api.companies.clear(),
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.companies.me, null);
      form.reset(emptyForm);
      setRegistry(emptyRegistry);
      setIdentifier("");
      setIdentifierError(null);
      setShowDetails(false);
      setEditing(false);
    },
  });

  const [employees, turnover, balance, linked, seatTeryt, city] = useWatch({
    control: form.control,
    name: ["employees", "turnoverEur", "balanceSheetEur", "hasLinkedEnterprises", "seatTeryt", "city"],
  });
  const canEstimate = [employees, turnover, balance].every((n) => typeof n === "number" && !Number.isNaN(n));

  if (saved.data && !editing) {
    return <CompanySummary profile={saved.data} onEdit={() => setEditing(true)} />;
  }

  return (
    <form onSubmit={handleSubmit((values) => createCompany.mutate(values))}>
      <PageHeader
        title={saved.data ? "Edytuj firmę" : "Dodaj firmę"}
        description="Wpisz NIP lub REGON – nazwę, adres i PKD pobierzemy z rejestru. Resztę uzupełnisz sam."
      />

      <FormSection
        title="Wyszukaj w rejestrze"
        description="Pobierzemy dane z rejestrów publicznych. Możesz też wpisać je ręcznie."
      >
        <Field
          label="NIP lub REGON"
          why="Po tym numerze pobierzemy nazwę, adres i PKD z CEIDG lub KRS, więc nie trzeba ich przepisywać."
          error={identifierError ?? undefined}
        >
          <InputWithAction
            inputMode="numeric"
            autoComplete="off"
            placeholder="np. 1111111111"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleLookup();
              }
            }}
            action={
              <Button variant="secondary" onClick={handleLookup} disabled={lookup.isPending}>
                {lookup.isPending ? "Szukam…" : "Pobierz dane"}
              </Button>
            }
          />
        </Field>

        {lookup.isError && (
          <Alert
            tone="danger"
            className="mt-4"
            title="Nie udało się pobrać danych"
            action={
              <Button variant="secondary" size="sm" onClick={enterManually}>
                Wpisz dane ręcznie
              </Button>
            }
          >
            {lookupErrorMessage(lookup.error)}
          </Alert>
        )}

        {!showDetails && !lookup.isError && (
          <button
            type="button"
            onClick={enterManually}
            className="mt-3 rounded-[4px] text-left text-sm font-medium text-accent underline-offset-4 hover:text-accent-hover hover:underline"
          >
            Nie mam NIP ani REGON pod ręką – wpiszę ręcznie
          </button>
        )}
      </FormSection>

      {showDetails && (
        <>
          <FormSection
            title="Dane z rejestru – sprawdź"
            description="Popraw pola, jeśli coś się nie zgadza albo rejestr zwrócił niepełne dane. Województwo, PKD i data rozpoczęcia wpływają na to, które nabory Ci pokażemy. Reszta to dane do wniosku."
          >
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
              <Field label="Nazwa" error={errors.name?.message} className="sm:col-span-2">
                <Input autoComplete="organization" {...register("name")} />
              </Field>
              <Field label="NIP" error={errors.nip?.message}>
                <Input inputMode="numeric" {...register("nip")} />
              </Field>
              <Field label="REGON" error={errors.regon?.message}>
                <Input inputMode="numeric" {...register("regon")} />
              </Field>
              <Field
                label="Forma prawna"
                why="Dane do wniosku – nie filtrujemy po niej naborów. Sprawdź w regulaminie, czy nabór przyjmuje Twoją formę prawną."
                error={errors.legalForm?.message}
              >
                <Select {...register("legalForm")}>
                  <option value="">— wybierz —</option>
                  {Object.entries(legalFormLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </Select>
              </Field>
              <Field label="KRS (puste dla JDG)" error={errors.krs?.message}>
                <Input inputMode="numeric" {...register("krs")} />
              </Field>
              <Field
                label="Data rozpoczęcia działalności"
                why="Niektóre nabory są tylko dla firm działających do 5 lat. Po tej dacie sprawdzimy, czy firma się kwalifikuje."
                error={errors.startedOn?.message}
              >
                <Input type="date" {...register("startedOn")} />
              </Field>
              <Field label="Ulica i numer" error={errors.street?.message} className="sm:col-span-2">
                <Input autoComplete="street-address" {...register("street")} />
              </Field>
              <Field label="Kod pocztowy" error={errors.postalCode?.message}>
                <Input placeholder="00-000" autoComplete="postal-code" {...register("postalCode")} />
              </Field>
              <Field label="Miejscowość" error={errors.city?.message}>
                <Input autoComplete="address-level2" {...register("city")} />
              </Field>
              <Field
                label="Województwo"
                why="Wiele naborów jest tylko dla jednego regionu. Sprawdzamy województwo siedziby, chyba że w Preferencjach podasz inne miejsce projektu."
                error={errors.voivodeship?.message}
              >
                <Select {...register("voivodeship")}>
                  <option value="">— wybierz —</option>
                  {voivodeships.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Gmina siedziby"
                className="sm:col-span-2"
                hint={seatTeryt ? undefined : "CEIDG podaje ją sama; dla spółek z KRS wybierz gminę z listy."}
                why="Część naborów jest tylko dla wybranych powiatów lub gmin, a intensywność pomocy regionalnej zależy od miejsca. Sprawdzamy gminę siedziby, chyba że w Preferencjach podasz inne miejsce projektu."
                error={errors.seatTeryt?.message}
              >
                <TerytPicker
                  value={seatTeryt ?? ""}
                  emptyLabel="nie wybrano"
                  placeholder={city ? `Wpisz nazwę gminy, np. ${city}` : undefined}
                  onChange={(code) => form.setValue("seatTeryt", code, { shouldDirty: true, shouldValidate: true })}
                />
              </Field>
              <Field
                label="Główne PKD"
                why="Po kodach PKD sprawdzimy nabory przeznaczone tylko dla wybranych branż."
                error={errors.pkdMain?.message}
              >
                <Input placeholder="np. 62.01.Z" {...register("pkdMain")} />
              </Field>
            </div>
          </FormSection>

          <FormSection
            title="Profil działalności"
            description="Czym firma się zajmuje. Wiele naborów jest tylko dla jednej branży, np. rybactwa albo rolnictwa – na tej podstawie je dopasujemy."
          >
            <FieldSet
              legend="Branże"
              hint="Po pobraniu danych zaznaczyliśmy profile wynikające z kodów PKD z rejestru. Popraw, jeśli robisz coś innego."
              error={errors.activityProfiles?.message}
            >
              <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                {Object.entries(activityProfileLabels).map(([value, label]) => (
                  <ChoiceChip key={value} value={value} label={label} {...register("activityProfiles")} />
                ))}
              </div>
            </FieldSet>
          </FormSection>

          <FormSection
            title="Uzupełnij"
            description="Tego nie ma w rejestrach. Na tej podstawie ocenimy, czy firma jest mikro, małym czy średnim przedsiębiorstwem. Od wielkości firmy zależy, do których naborów możesz się zgłosić."
          >
            <div className="grid gap-x-4 gap-y-5 sm:grid-cols-3">
              <Field
                label="Zatrudnienie"
                hint="Etaty, średnio w roku"
                why="Od liczby pracowników zależy, czy firma jest mikro (do 9 osób), mała (do 49) czy średnia (do 249)."
                error={errors.employees?.message}
              >
                <Input type="number" {...register("employees", { valueAsNumber: true })} />
              </Field>
              <Field
                label="Roczny obrót"
                hint="Ostatni zamknięty rok"
                why="Wielkość firmy liczymy z zatrudnienia oraz obrotu albo sumy bilansowej – wystarczy, że jedno z dwóch mieści się w limicie."
                note={formatInputAmount(turnover, "EUR")}
                error={errors.turnoverEur?.message}
              >
                <Input type="number" suffix="EUR" {...register("turnoverEur", { valueAsNumber: true })} />
              </Field>
              <Field
                label="Suma bilansowa"
                hint="Ostatni zamknięty rok"
                why="Gdy obrót przekracza limit, firma może się zmieścić sumą bilansową – dlatego pytamy o obie."
                note={formatInputAmount(balance, "EUR")}
                error={errors.balanceSheetEur?.message}
              >
                <Input
                  type="number"
                  suffix="EUR"
                  {...register("balanceSheetEur", { valueAsNumber: true })}
                />
              </Field>
              <Field
                label="Obrót, rok wcześniejszy"
                why="Status MŚP traci się dopiero po dwóch latach z rzędu ponad limitem, więc wnioski pytają o oba lata. Wielkość liczymy z ostatniego roku."
                error={errors.turnoverPrevEur?.message}
              >
                <Input type="number" suffix="EUR" {...register("turnoverPrevEur", { valueAsNumber: true })} />
              </Field>
              <Field label="Suma bilansowa, rok wcześniejszy" error={errors.balancePrevEur?.message}>
                <Input type="number" suffix="EUR" {...register("balancePrevEur", { valueAsNumber: true })} />
              </Field>
            </div>

            <Checkbox
              className="mt-6"
              label="Ktoś ma ponad 25% udziałów w mojej firmie albo moja firma w innej"
              why="Przy udziałach ponad 25% do Twoich pracowników i obrotów dolicza się dane firm powiązanych – w całości albo proporcjonalnie do udziału – więc wielkość firmy może się zmienić."
              {...register("hasLinkedEnterprises")}
            />
            {linked && (
              <Field
                className="mt-4"
                label="Kto ma ponad 25%"
                why="Wpisz nazwę i udział, np. „ABC sp. z o.o. – 40%”. Na razie nie przeliczamy tego automatycznie – oznaczymy wielkość firmy jako niepewną, a te dane przydadzą się we wniosku."
                error={errors.linkedEnterprisesNote?.message}
              >
                <Input {...register("linkedEnterprisesNote")} />
              </Field>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-control bg-surface-muted px-4 py-3 text-sm">
              <span className="text-ink-muted">Wstępna kategoria:</span>
              {canEstimate ? (
                <Badge tone="accent">{sizeLabels[estimateSize(employees, turnover, balance)]}</Badge>
              ) : (
                <span className="text-ink-subtle">uzupełnij trzy pola powyżej</span>
              )}
            </div>
          </FormSection>

          <div className="flex flex-col gap-4 border-t border-line pt-6 lg:pl-[calc(16rem+2.5rem)]">
            {createCompany.isError && (
              <Alert tone="danger" title="Nie udało się zapisać firmy">
                {createCompany.error.message}
              </Alert>
            )}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={createCompany.isPending}>
                {createCompany.isPending ? "Zapisuję…" : "Zapisz firmę"}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => clearCompany.mutate()}
                disabled={clearCompany.isPending}
              >
                {clearCompany.isPending ? "Czyszczę…" : "Wyczyść"}
              </Button>
              {saved.data && (
                <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                  Anuluj
                </Button>
              )}
            </div>
          </div>
        </>
      )}
    </form>
  );
}
