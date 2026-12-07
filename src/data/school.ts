// Facts for the home page: only from veon/client.json (ids in comments). Nothing here is invented.

export type LevelId = "sadochok" | "nulivka" | "pochatkova" | "serednia" | "starsha";

export interface Level {
  id: LevelId;
  name: string;
  /** Age or grade only where client.json states it (B-F010, company.business_lines). */
  age?: string;
}

export const levels: Level[] = [
  { id: "sadochok", name: "Садочок", age: "від 3 років" },
  { id: "nulivka", name: "Нулівка", age: "5,5 року на 1 вересня" },
  { id: "pochatkova", name: "Початкова школа" },
  { id: "serednia", name: "Середня школа" },
  { id: "starsha", name: "Старша школа" },
];

export interface Campus {
  id: string;
  street: string;
  address: string;
  /** Levels per campus — L-F002. */
  levels: LevelId[];
  phone: string;
  tel: string;
  email: string;
  map: string;
}

const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// company.contacts.phones[0–2], emails (welcome@ — Клепарівська, info@ — Наукова, zolota@ — Золота), addresses.
export const campuses: Campus[] = [
  {
    id: "kleparivska",
    street: "Клепарівська, 39А",
    address: "м. Львів, вул. Клепарівська, 39А",
    levels: ["sadochok", "nulivka", "pochatkova"],
    phone: "067 674 46 69",
    tel: "+380676744669",
    email: "welcome@vilni.school",
    map: map("Львів, вулиця Клепарівська, 39А"),
  },
  {
    id: "naukova",
    street: "Наукова, 7",
    address: "м. Львів, вул. Наукова, 7",
    levels: ["sadochok", "nulivka", "pochatkova", "serednia", "starsha"],
    phone: "068 351 15 18",
    tel: "+380683511518",
    email: "info@vilni.school",
    map: map("Львів, вулиця Наукова, 7"),
  },
  {
    id: "zolota",
    street: "Золота, 8",
    address: "м. Львів, вул. Золота, 8",
    levels: ["sadochok", "serednia", "starsha"],
    phone: "067 592 84 80",
    tel: "+380675928480",
    email: "zolota@vilni.school",
    map: map("Львів, вулиця Золота, 8"),
  },
];

// company.contacts.phones[3]
export const online = { phone: "097 151 99 72", tel: "+380971519972" };

// socials (status confirmed only)
export const socials = [
  { name: "Instagram", url: "https://www.instagram.com/vilni.school" },
  { name: "Facebook", url: "https://www.facebook.com/vilni.school" },
  { name: "YouTube", url: "https://www.youtube.com/channel/UCP7bOHeZ47Nb6Byk_lZVeZw" },
];

export const nav = [
  { href: "#rivni", label: "Рівні" },
  { href: "#den", label: "Шкільний день" },
  { href: "#pidkhid", label: "Підхід" },
  { href: "#pozaurochne", label: "Після уроків" },
  { href: "#online", label: "Онлайн-школа" },
  { href: "#vstup", label: "Вступ і вартість" },
  { href: "#kampusy", label: "Контакти" },
];

export const FUTURE = "Розділ у розробці";
export const levelName = (id: LevelId) => levels.find((l) => l.id === id)?.name ?? id;
