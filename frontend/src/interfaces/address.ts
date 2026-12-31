export interface Address {
  _id: string;
  nama: string;
  detail: string;
  provinsi: string;
  kabupaten: string;
  kecamatan: string;
  kelurahan: string;
}
export interface Region {
  code: string;
  name: string;
  postal_code?: string | null;
}
