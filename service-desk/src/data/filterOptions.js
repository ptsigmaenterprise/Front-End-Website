const DEFAULT_YEARS = [2023, 2024, 2025];

const MONTHS = [
  { value: 1, label: "Januari" },
  { value: 2, label: "Februari" },
  { value: 3, label: "Maret" },
  { value: 4, label: "April" },
  { value: 5, label: "Mei" },
  { value: 6, label: "Juni" },
  { value: 7, label: "Juli" },
  { value: 8, label: "Agustus" },
  { value: 9, label: "September" },
  { value: 10, label: "Oktober" },
  { value: 11, label: "November" },
  { value: 12, label: "Desember" },
];

const maybeAddAllOption = (data, { includeAllOption, allLabel }) => {
  if (!includeAllOption) {
    return data;
  }
  return [{ value: "", label: allLabel }, ...data];
};

export const buildYearOptions = ({
  includeAllOption = false,
  allLabel = "Semua Tahun",
  asNumber = false,
} = {}) => {
  const base = DEFAULT_YEARS.map((year) => ({
    value: asNumber ? year : String(year),
    label: String(year),
  }));
  return maybeAddAllOption(base, { includeAllOption, allLabel });
};

export const buildMonthOptions = ({
  includeAllOption = false,
  allLabel = "Semua Bulan",
  asNumber = false,
} = {}) => {
  const base = MONTHS.map((month) => ({
    value: asNumber ? month.value : String(month.value),
    label: month.label,
  }));
  return maybeAddAllOption(base, { includeAllOption, allLabel });
};

export { DEFAULT_YEARS, MONTHS };
