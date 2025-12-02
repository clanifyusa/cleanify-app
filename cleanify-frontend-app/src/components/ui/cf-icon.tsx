"use client";

import * as React from "react";
import {
  LayoutDashboard,
  User,
  Users,
  Contact,
  Contact2,
  ClipboardList,
  ClipboardCheck,
  FileText,
  Receipt,
  DollarSign,
  CalendarDays,
  CalendarCheck,
  CalendarRange,
  Clock,
  Clock3,
  Map,
  MapPin,
  Landmark,
  Home,
  Building,
  Building2,
  BedDouble,
  Bath,
  Ruler,
  Package,
  Shirt,
  Utensils,
  Sofa,
  BaggageClaim,
  Search,
  Filter,
  ListChecks,
  Settings,
  LogOut,
  ArrowLeft,
  ArrowRight,
  Eye,
  Edit3,
  Trash2,
  Copy,
  Star,
  Tag,
  Circle,
  Loader,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  Phone,
  Mail,
} from "lucide-react";

const iconMap = {
  // CORE NAV
  dashboard: LayoutDashboard,
  owner: User,
  client: User,
  clients: Users,
  lead: Contact,
  leads: Contact2,
  quote: FileText,
  quotes: FileText,
  job: ClipboardList,
  jobs: ClipboardList,
  checklist: ClipboardCheck,

  // MONEY / DOCUMENTS
  invoice: Receipt,
  invoices: Receipt,
  payment: DollarSign,
  paid: CheckCircle2,
  unpaid: AlertTriangle,
  overdue: AlertTriangle,

  // TIME / SCHEDULE
  schedule: CalendarDays,
  calendar: CalendarDays,
  today: CalendarCheck,
  time: Clock3,
  frequency: Clock,
  onetime: Clock,
  weekly: CalendarRange,
  biweekly: CalendarRange,
  monthly: CalendarRange,

  // LOCATION / PROPERTY
  map: Map,
  location: MapPin,
  city: Landmark,
  home: Home,
  house: Home,
  apartment: Building2,
  condo: Building,
  office: Building,
  airbnb: Landmark,

  // PROPERTY DETAILS
  sqft: Ruler,
  bedroom: BedDouble,
  bedrooms: BedDouble,
  bathroom: Bath,
  bathrooms: Bath,

  // OPERATIONS / CREWS
  cleaner: User,
  crew: Users,
  supplies: Package,
  laundry: Shirt,
  linens: BedDouble,
  kitchen: Utensils,
  livingroom: Sofa,
  travel: BaggageClaim,

  // CONTACT
  phone: Phone,
  email: Mail,

  // UX UTILITIES
  search: Search,
  filter: Filter,
  sort: ListChecks,
  settings: Settings,
  profile: User,
  logout: LogOut,
  back: ArrowLeft,
  next: ArrowRight,
  view: Eye,
  edit: Edit3,
  delete: Trash2,
  duplicate: Copy,

  // META / STATUS
  favorite: Star,
  star: Star,
  tag: Tag,
  statusNew: Circle,
  statusInProgress: Loader,
  statusDone: CheckCircle2,
  statusCanceled: XCircle,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
  success: CheckCircle2,
} as const;

export type CFIconName = keyof typeof iconMap;

export interface CFIconProps extends React.SVGProps<SVGSVGElement> {
  name: CFIconName;
  className?: string;
}

export function CFIcon({ name, className, ...props }: CFIconProps) {
  const Icon = iconMap[name];

  if (!Icon) {
    return null;
  }

  const mergedClassName = ["h-5 w-5", className].filter(Boolean).join(" ");

  return <Icon className={mergedClassName} aria-hidden="true" {...props} />;
}
