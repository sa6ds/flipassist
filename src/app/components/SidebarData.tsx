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
    title: "Dashboard",
    icon: <GridIcon size={16} />,
    path: "/dashboard",
    new: false,
  },
  {
    title: "Inventory",
    icon: <ArchiveIcon size={16} />,
    path: "/inventory",
    new: false,
  },
  {
    title: "Finances",
    icon: <FinancesIcon size={16} />,
    path: "/finances",
    new: true,
  },
  {
    title: "Calculators",
    icon: <CalculatorIcon size={16} />,
    path: "/calculators",
    new: false,
  },
  { title: "Tools", icon: <ToolIcon size={16} />, path: "/tools", new: false },
  {
    title: "Settings",
    icon: <SlidersIcon size={16} />,
    path: "/settings",
    new: false,
  },
];
