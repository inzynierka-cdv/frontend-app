"use client";

import { useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/api";
import { companySchema, type CompanyInput } from "@/lib/schemas/company";
import { estimateSize } from "@/lib/companySize";
import { legalFormLabels, sizeLabels, voivodeships } from "@/lib/labels";

// pomocnicze opakowanie pola: etykieta + pole + błąd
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
  const [showDetails, setShowDetails] = useState(false); // czy pokazać resztę formularza

  const form = useForm<CompanyInput>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      nip: "", name: "", regon: "", krs: "", street: "", postalCode: "",
      city: "", voivodeship: "", pkdMain: "", hasLinkedEnterprises: false,
    },
  });
  const { register, handleSubmit, formState: { errors } } = form;

  // 1) pobranie danych z rejestru po NIP
  const lookup = useMutation({
    mutationFn: (nip: string) => api.companies.lookup(nip),
    onSuccess: (data) => {
      form.reset({ ...form.getValues(), ...data }); // wstaw dane do pól
      setShowDetails(true);
    },
  });

  async function handleLookup() {
    const nipOk = await form.trigger("nip"); // sprawdź tylko pole NIP
    if (nipOk) lookup.mutate(form.getValues("nip"));
  }

  // 2) zapis firmy
  const createCompany = useMutation({
    mutationFn: (values: CompanyInput) => api.companies.create(values),
  });

  // podgląd rozmiaru firmy na bieżąco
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

      {/* KROK A: NIP */}
      <Field label="NIP" error={errors.nip?.message}>
        <div className="flex gap-2">
          <input className={input} placeholder="1111111111" {...register("nip")} />
          <button type="button" className="border px-2" onClick={handleLookup}
            disabled={lookup.isPending}>
            {lookup.isPending ? "Szukam…" : "Pobierz dane"}
          </button>
        </div>
      </Field>

      {lookup.isError && (
        <p className="text-red-600">
          {lookup.error.message}.{" "}
          <button type="button" className="underline" onClick={() => setShowDetails(true)}>
            Wpisz dane ręcznie
          </button>
        </p>
      )}
      {!showDetails && !lookup.isError && (
        <button type="button" className="self-start text-sm underline"
          onClick={() => setShowDetails(true)}>
          Nie mam NIP pod ręką – wpiszę ręcznie
        </button>
      )}

      {/* KROK B: reszta danych */}
      {showDetails && (
        <>
          <h2 className="mt-2 font-semibold">Dane z rejestru – sprawdź</h2>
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
        </>
      )}

      {/* podgląd: dokładnie to, co poszło na backend */}
      {createCompany.isSuccess && (
        <div>
          <p className="text-green-700">Zapisano. Wysłane dane:</p>
          <pre className="text-xs">{JSON.stringify(createCompany.variables, null, 2)}</pre>
        </div>
      )}
    </form>
  );
}