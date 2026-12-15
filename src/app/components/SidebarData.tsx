import {
  ActivityIcon,
  ArchiveIcon,
  CalculatorIcon,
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
    title: "Calculators",
    icon: <CalculatorIcon size={16} />,
    path: "/calculators",
    new: false,
  },
  { title: "Tools", icon: <ToolIcon size={16} />, path: "/tools", new: true },
  {
    title: "Monitors",
    icon: <ActivityIcon size={16} />,
    path: "/monitors",
    new: false,
  },
  {
    title: "Settings",
    icon: <SlidersIcon size={16} />,
    path: "/settings",
    new: false,
  },
];
