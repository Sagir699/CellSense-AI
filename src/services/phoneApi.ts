export interface Phone {
  dataSource?: string;
  priceSource?: string | null;
  priceDate?: string | null;
  priceVariant?: string | null;
  specSource?: string | null;
  verification?: string;
  ramOptions?: number[];
  storageOptions?: number[];
  network5g?: boolean | null;
  estimatedPrice?: number | null;
  priceBasis?: string | null;
  id: number;
  name: string;
  brand: string;
  image: string | null;
  releaseDate: string | null;
  specs: {
    processor: string | null;
    ram: string | null;
    storage: string | null;
    ram_gb: number | null;
    storage_gb: number | null;
    battery_mah: number | null;
    display: string | null;
    camera: string | null;
    battery: string | null;
    operating_system: string | null;
  } | null;
}

interface PhonesResponse {
  success: boolean;
  total: number;
  phones: Phone[];
}

export async function getPhones(): Promise<Phone[]> {
  const response = await fetch(
    `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/phones`,
  );

  if (!response.ok) {
    throw new Error("Failed to load smartphones");
  }

  const data: PhonesResponse = await response.json();

  if (!data.success) {
    throw new Error("Unable to retrieve smartphones");
  }

  return data.phones;
}
