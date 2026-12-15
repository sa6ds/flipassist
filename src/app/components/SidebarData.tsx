import {
  ActivityIcon,
  ArchiveIcon,
  CalculatorIcon,
  GridIcon,
  SlidersIcon,
  ToolIcon,
} from "./icons";

export const SidebarData = [
  { title: "Dashboard", icon: <GridIcon />, path: "/dashboard", new: false },
  { title: "Inventory", icon: <ArchiveIcon />, path: "/inventory", new: false },
  {
    title: "Calculators",
    icon: <CalculatorIcon />,
    path: "/calculators",
    new: false,
  },
  { title: "Tools", icon: <ToolIcon />, path: "/tools", new: true },
  { title: "Monitors", icon: <ActivityIcon />, path: "/monitors", new: false },
  { title: "Settings", icon: <SlidersIcon />, path: "/settings", new: false },
];
