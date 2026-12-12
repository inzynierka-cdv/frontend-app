import type { StepGuide } from "@/lib/schemas/application";
import { extendGuide, type GuideContent } from "@/lib/application/guide";

const applicantBase: StepGuide = {
  intro:
    "Dane firmy z profilu w Grantoo. Na ich podstawie instytucja sprawdza, czy firma może dostać wsparcie, dlatego muszą się zgadzać z KRS albo CEIDG.",
  prepare: [
    "Odpis z KRS albo wydruk z CEIDG – porównaj z nim nazwę, adres, formę prawną i PKD.",
    "Zatrudnienie, roczny obrót i sumę bilansową – z nich wynika wielkość firmy w oświadczeniu o statusie MŚP.",
    "Imię, nazwisko i telefon osoby do kontaktu – Grantoo zna tylko jej e-mail.",
  ],
  tips: [
    "Status MŚP (mikro, małe albo średnie przedsiębiorstwo) to oświadczenie firmy. Jeśli ktoś ma ponad 25% udziałów w Twojej firmie albo Twoja firma w innej, zatrudnienie i obroty liczy się razem z firmami powiązanymi.",
  ],
};

export function applicantGuide(extra: GuideContent = {}): StepGuide {
  return extendGuide(applicantBase, extra);
}

export const applicantTips = {
  lsiParp:
    "W LSI dopiszesz dane, których nie ma w profilu: powiat i gminę siedziby oraz PKD w dwóch wersjach – 2007 i 2025.",
  wod2021: "W WOD2021 dopiszesz powiat i gminę siedziby – tych danych nie ma w profilu.",
  generic:
    "Sprawdź w regulaminie naboru, o jakie dane firmy pyta formularz. Systemy PARP i WOD2021 chcą np. powiatu i gminy, a PARP także PKD 2007 i 2025.",
};

export const enterTip =
  "LSI liczy Enter jako znak, a Word nie. Tekst wklejony z Worda może przekroczyć limit – licznik w Grantoo liczy tak jak LSI.";

export function summaryGuide(system: string, { incentiveEffect }: { incentiveEffect: boolean }, extra: GuideContent = {}): StepGuide {
  return extendGuide(
    {
      intro: `Lista kontrolna przed przeniesieniem wniosku do ${system}. Ten ekran nic nie wysyła – pokazuje braki i to, co trzeba przygotować poza Grantoo.`,
      prepare: [
        "Wszystkie wymagane pola – braki są wypisane niżej.",
        "Limity w znakach, słowach albo stronach.",
        "Oświadczenia, które złożysz w systemie: prawdziwość danych, VAT, brak wykluczeń i sankcji, zgoda RODO.",
        ...(incentiveEffect ? ["Datę rozpoczęcia – projekt nie może się zacząć przed złożeniem wniosku."] : []),
      ],
      tips: ["Brak obowiązkowego załącznika – w wielu naborach oznacza odrzucenie."],
    },
    extra,
  );
}

export const lsiParpSummary = {
  reviewers: ["Po złożeniu PARP może wezwać do uzupełnień – zwykle masz na nie 3–5 dni roboczych."],
  tips: ["Tekst wklejony z Worda przekracza limit, bo LSI liczy Enter jako znak."],
};

const lastDayTip = "Przeniesienie treści, wgranie plików i podpis zajmują czas. Nie zostawiaj wysyłki na ostatni dzień naboru.";

function submitGuide(system: string, intro: string, extra: GuideContent = {}, deadlineTip = lastDayTip): StepGuide {
  return extendGuide(
    {
      intro,
      prepare: [
        `Dostęp do konta w ${system}.`,
        "Eksport szkicu – z wersji do druku skopiujesz odpowiedzi.",
        "Pliki z listy „Do przygotowania”.",
        "Kto w firmie podpisuje wniosek i w jaki sposób – zasady podpisu podaje regulamin naboru.",
      ],
    },
    { ...extra, tips: [...(extra.tips ?? []), deadlineTip] },
  );
}

export const submitGuides = {
  lsiParp: submitGuide(
    "LSI PARP",
    "Wniosek składasz w LSI PARP, generatorze wniosków PARP – Grantoo nic nie wysyła. Treść przenosisz pole po polu, a załączniki wgrywasz w systemie.",
    {
      tips: [
        "Tabele (zespół, zasoby, harmonogram) wypełniasz w LSI wiersz po wierszu – w Grantoo masz tylko ich skrót.",
        "Po wklejeniu sprawdź liczniki w LSI – Enter liczy się jako znak.",
        "Po złożeniu PARP może wezwać do uzupełnień – zwykle masz 3–5 dni roboczych.",
      ],
    },
  ),
  wod2021: submitGuide(
    "WOD2021",
    "Wniosek składasz w systemie WOD2021 – Grantoo nic nie wysyła. Formularz jest krótszy niż w naborach krajowych, a dużą część wniosku stanowią obowiązkowe pliki.",
    {
      tips: [
        "Bez formularza opisowego, testu dojrzałości cyfrowej i oświadczenia o statusie MŚP wniosek dostanie ocenę negatywną bez wezwania do uzupełnienia.",
      ],
    },
  ),
  fundingTenders: submitGuide(
    "Funding & Tenders Portal",
    "Wniosek składasz w Funding & Tenders Portal Komisji Europejskiej – Grantoo nic nie wysyła. Short proposal to formularz z trzema plikami.",
    {
      tips: ["Short proposal możesz złożyć w każdej chwili. Full proposal ma terminy – w 2027: 20.01, 17.03, 1.09 i 4.11."],
    },
    "Podręcznik portalu F&T zaleca składanie wniosku co najmniej 48 godzin przed zamknięciem naboru.",
  ),
  sploro: submitGuide(
    "sploro",
    "Wniosek składasz w formularzu online na platformie sploro – Grantoo nic nie wysyła. Limity są w słowach.",
    {
      prepare: ["Dane osoby prawnie odpowiedzialnej za firmę."],
      tips: ["Grant jest wypłacany w transzach: 5000 EUR na start, do 20 000 EUR po 3. miesiącu, reszta po 6."],
    },
  ),
  smeFund: submitGuide(
    "portalu SME Fund",
    "Wniosek o voucher składasz w portalu SME Fund – Grantoo nic nie wysyła. To krótki formularz i dwa dokumenty: zaświadczenie o numerze VAT i wyciąg bankowy.",
    { tips: ["Najpierw voucher, potem zgłoszenie i opłata."] },
    "Pula może się wyczerpać przed końcem naboru – w tym wypadku liczy się kolejność.",
  ),
  generic: submitGuide(
    "systemie instytucji",
    "Wniosek składasz w systemie wskazanym w ogłoszeniu naboru – Grantoo nic nie wysyła.",
    { tips: ["Sprawdź, czy system liczy Enter jako znak – panele PARP i FEO tak robią."] },
  ),
};
