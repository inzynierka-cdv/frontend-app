"use client";

import { useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/api";
import { companySchema, identifierSchema, type CompanyInput } from "@/lib/schemas/company";
import { estimateSize } from "@/lib/companySize";
import { legalFormLabels, sizeLabels, voivodeships } from "@/lib/labels";
import { applyServerErrors } from "@/lib/applyServerErrors";
import { ApiError } from "@/api/http";

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      {children}
      {error && <span className="text-sm text-red-600">{error}</span>}
    </label>
  );
}

const input = "border p-1";

export default function CompanyPage() {
  const [showDetails, setShowDetails] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [identifierError, setIdentifierError] = useState<string | null>(null);

  const form = useForm<CompanyInput>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      nip: "", name: "", regon: "", krs: "", street: "", postalCode: "",
      city: "", voivodeship: "", pkdMain: "", hasLinkedEnterprises: false,
    },
  });
  const { register, handleSubmit, formState: { errors } } = form;

  const lookup = useMutation({
    mutationFn: (id: string) => api.companies.lookup(id),
    onSuccess: (data) => {
      form.reset({ ...form.getValues(), ...data });
      setShowDetails(true);
    },
  });

  function handleLookup() {
    const cleaned = identifier.replace(/[\s-]/g, "");
    const result = identifierSchema.safeParse(cleaned);
    if (!result.success) {
      setIdentifierError(result.error.issues[0].message);
      return;
    }
    setIdentifierError(null);
    lookup.mutate(result.data);
  }

  function enterManually() {
    const cleaned = identifier.replace(/[\s-]/g, "");
    if (/^\d{10}$/.test(cleaned)) form.setValue("nip", cleaned);
    if (/^(\d{9}|\d{14})$/.test(cleaned)) form.setValue("regon", cleaned);
    setShowDetails(true);
  }

  const createCompany = useMutation({
    mutationFn: (values: CompanyInput) => api.companies.create(values),
    onError: (error) => applyServerErrors(error, form.setError),
  });

  const [employees, turnover, balance] = useWatch({
    control: form.control,
    name: ["employees", "turnoverEur", "balanceSheetEur"],
  });
  const canEstimate = [employees, turnover, balance].every((n) => typeof n === "number" && !Number.isNaN(n));

  return (
    <form
      onSubmit={handleSubmit((values) => createCompany.mutate(values))}
      className="flex max-w-xl flex-col gap-3"
    >
      <h1 className="text-2xl font-bold">Dodaj firmę</h1>

      <Field label="NIP lub REGON" error={identifierError ?? undefined}>
        <div className="flex gap-2">
          <input
            className={input}
            placeholder="1111111111"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleLookup();
              }
            }}
          />
          <button type="button" className="border px-2" onClick={handleLookup}
            disabled={lookup.isPending}>
            {lookup.isPending ? "Szukam…" : "Pobierz dane"}
          </button>
        </div>
      </Field>

      {lookup.isError && (
  <p className="text-red-600">
    {lookup.error instanceof ApiError && lookup.error.status === 401
      ? "Zaloguj się, żeby pobrać dane firmy."
      : `${lookup.error.message}.`}{" "}
    <button type="button" className="underline" onClick={enterManually}>
      Wpisz dane ręcznie
    </button>
  </p>
)}
      {!showDetails && !lookup.isError && (
        <button type="button" className="self-start text-sm underline" onClick={enterManually}>
          Nie mam NIP ani REGON pod ręką – wpiszę ręcznie
        </button>
      )}

      {showDetails && (
        <>
          <h2 className="mt-2 font-semibold">Dane z rejestru – sprawdź</h2>
          <Field label="NIP" error={errors.nip?.message}>
            <input className={input} {...register("nip")} />
          </Field>
          <Field label="Nazwa" error={errors.name?.message}>
            <input className={input} {...register("name")} />
          </Field>
          <Field label="Forma prawna" error={errors.legalForm?.message}>
            <select className={input} {...register("legalForm")}>
              <option value="">— wybierz —</option>
              {Object.entries(legalFormLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
          <Field label="REGON" error={errors.regon?.message}>
            <input className={input} {...register("regon")} />
          </Field>
          <Field label="KRS (puste dla JDG)" error={errors.krs?.message}>
            <input className={input} {...register("krs")} />
          </Field>
          <Field label="Ulica i numer" error={errors.street?.message}>
            <input className={input} {...register("street")} />
          </Field>
          <Field label="Kod pocztowy" error={errors.postalCode?.message}>
            <input className={input} placeholder="00-000" {...register("postalCode")} />
          </Field>
          <Field label="Miejscowość" error={errors.city?.message}>
            <input className={input} {...register("city")} />
          </Field>
          <Field label="Województwo" error={errors.voivodeship?.message}>
            <select className={input} {...register("voivodeship")}>
              <option value="">— wybierz —</option>
              {voivodeships.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </Field>
          <Field label="Główne PKD" error={errors.pkdMain?.message}>
            <input className={input} placeholder="62.01.Z" {...register("pkdMain")} />
          </Field>

          <h2 className="mt-2 font-semibold">Uzupełnij (nie ma tego w rejestrach)</h2>
          <Field label="Zatrudnienie (etaty, średnio w roku)" error={errors.employees?.message}>
            <input type="number" className={input}
              {...register("employees", { valueAsNumber: true })} />
          </Field>
          <Field label="Roczny obrót (EUR)" error={errors.turnoverEur?.message}>
            <input type="number" className={input}
              {...register("turnoverEur", { valueAsNumber: true })} />
          </Field>
          <Field label="Suma bilansowa (EUR)" error={errors.balanceSheetEur?.message}>
            <input type="number" className={input}
              {...register("balanceSheetEur", { valueAsNumber: true })} />
          </Field>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("hasLinkedEnterprises")} />
            Ktoś ma ponad 25% udziałów w mojej firmie albo moja firma w innej
          </label>

          {canEstimate && (
            <p className="rounded bg-gray-100 p-2">
              Wstępnie: <b>{sizeLabels[estimateSize(employees, turnover, balance)]}</b>
            </p>
          )}

          <button type="submit" className="self-start border px-3 py-1"
            disabled={createCompany.isPending}>
            {createCompany.isPending ? "Zapisuję…" : "Zapisz firmę"}
          </button>

          {createCompany.isError && (
            <p className="text-red-600">{createCompany.error.message}</p>
          )}
        </>
      )}

      {createCompany.isSuccess && (
        <div>
          <p className="text-green-700">Zapisano. Wysłane dane:</p>
          <pre className="text-xs">{JSON.stringify(createCompany.variables, null, 2)}</pre>
        </div>
      )}
    </form>
  );
}