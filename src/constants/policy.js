export const POLICY_STATUS = {
  ACTIVE: { label: 'Active', color: 'green' },
  EXPIRED: { label: 'Expired', color: 'orange' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
}

export const COVER_TYPE = {
  COMPREHENSIVE: { label: 'Comprehensive' },
  THIRD_PARTY: { label: 'Third party' },
}

export const ADD_ON = {
  NATURAL_DISASTER: { label: 'Flood and natural disaster' },
  STRIKE_RIOT: { label: 'Strike, riot and civil commotion' },
  PERSONAL_ACCIDENT: { label: 'Personal accident' },
}

export const VEHICLE_TYPE = {
  CAR: { label: 'Car' },
  MOTORCYCLE: { label: 'Motorcycle' },
  THREE_WHEELER: { label: 'Three-wheeler' },
  VAN: { label: 'Van' },
  LORRY: { label: 'Lorry' },
  BUS: { label: 'Bus' },
  SUV: { label: 'SUV' },
  OTHER: { label: 'Other' },
}

/** Options for an AntD Select from one of the maps above. */
export const toOptions = (map) => Object.entries(map).map(([value, { label }]) => ({ value, label }))
