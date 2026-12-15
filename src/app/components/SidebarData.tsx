import {
  ArchiveIcon,
  CalculatorIcon,
  FinancesIcon,
  GridIcon,
  SlidersIcon,
  ToolIcon,
} from "./icons";

export const SidebarData = [
  {
    heading: "Workspace",
    items: [
      { title: "Dashboard", Icon: GridIcon, path: "/dashboard" },
      { title: "Inventory", Icon: ArchiveIcon, path: "/inventory" },
      { title: "Finances", Icon: FinancesIcon, path: "/finances" },
    ],
  },
  {
    heading: "Toolkit",
    items: [
      { title: "Calculators", Icon: CalculatorIcon, path: "/calculators" },
      { title: "Tools", Icon: ToolIcon, path: "/tools" },
    ],
  },
  {
    heading: "Account",
    items: [{ title: "Settings", Icon: SlidersIcon, path: "/settings" }],
  },
];
