export interface Customer { _id: string; name: string; city: string; since: string; renewals: number; dependents: { relation: string; age: number }[] }
export interface Partner { _id: string; type: string; registeredOn: string; contractValidTill: string; rateCard: { item: string; price: number }[]; pending: number; totalPaid: number; revenue: number }
export interface ServiceRequest { _id: string; customerId: string; partnerId?: string; kind: string; status: "open" | "closed" }
export interface Emergency { _id: string; customerId: string; classification: "real" | "false" | "unverified"; partnerId?: string; closed: boolean }
