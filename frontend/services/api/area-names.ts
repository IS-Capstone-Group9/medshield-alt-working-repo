// Display names for recorded area labels (decisions 021 and 022). Data keys and CSV exports keep the recorded label;
// only on-screen text uses these names. Government and Hospital are buyer groups delivered in Quezon, not places.
const AREA_DISPLAY_NAMES: Record<string, string> = {
  'CAM SUR': 'Camarines Sur',
  'CAMARINES SUR': 'Camarines Sur',
  'CAM NORTE': 'Camarines Norte',
  'CAMARINES NORTE': 'Camarines Norte',
  'LOWER CAVITE': 'Lower Cavite (Cavite)',
  'CAVITE': 'Cavite',
  'BATANGAS': 'Batangas',
  'QUEZON': 'Quezon',
  'LAGUNA': 'Laguna',
  'MARINDUQUE': 'Marinduque',
  'ALBAY': 'Albay',
  'MINDORO': 'Mindoro (province not stated)',
  'BICOL': 'Bicol (province not stated)',
  'EAST': 'Eastern Quezon route',
  'EASTERN': 'Eastern Quezon route',
  'GOVERNMENT': 'Government accounts (Quezon)',
  'HOSPITAL': 'Hospital accounts (Quezon)',
  'ADMIN': 'Office / house accounts',
  'PHARMA': 'Hospital pharmacy channel (Quezon)',
  'SUPPLIES': 'Medical supplies and equipment line',
  'SUPPLIES AND EQUIPMENT': 'Medical supplies and equipment line',
  'EQUIPMENT': 'PPE and infection-control line',
  'LOSSES': 'Losses (internal adjustment)',
  'PERSONAL': 'Personal (internal adjustment)',
}

export const areaDisplayName = (label: string | null | undefined): string => {
  if (!label) return '–'
  const key = label.trim().toUpperCase().replace(/_/g, ' ')
  return AREA_DISPLAY_NAMES[key] ?? key.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())
}
