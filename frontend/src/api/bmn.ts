import apiClient from './client';

export interface BmnValidationResult {
  valid: boolean;
  data?: {
    id: number;
    kode_barang: string;
    nup: string;
    nama_barang: string;
    merk: string;
    tipe_barang: string;
    ruangan?: string;
    lokasi?: string;
    kondisi?: string;
    status_operasional?: string;
    source: 'bmn_master' | 'assets_bmn';
  };
  message?: string;
}

export interface BmnValidationResponse {
  success: boolean;
  data: BmnValidationResult;
}

export const bmnApi = {
  // Validate kode barang and NUP
  validateBmn: async (kodeBarang: string, nup: string): Promise<BmnValidationResult> => {
    const response = await apiClient.get<BmnValidationResponse>(
      `/bmn/validate?kode_barang=${encodeURIComponent(kodeBarang)}&nup=${encodeURIComponent(nup)}`
    );
    return response.data.data;
  },

  // Search BMN by kode barang or NUP
  searchBmn: async (query: string): Promise<any[]> => {
    const response = await apiClient.get(`/bmn/search?q=${encodeURIComponent(query)}`);
    return response.data.data;
  },
};
