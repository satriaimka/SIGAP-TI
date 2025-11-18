import apiClient from './client';

export interface AssetStats {
  total_assets: number;
  condition_baik: number;
  condition_rusak_ringan: number;
  condition_rusak_berat: number;
}

export interface Asset {
  id: number;
  kode_barang: string;
  nup: string;
  nama_barang: string;
  merk: string | null;
  tipe_barang: string | null;
  tahun_perolehan: number | null;
  kondisi: string | null;
  status_operasional: string;
  lokasi: string | null;
  ruangan: string | null;
  nilai_perolehan: number | null;
  created_at: string;
  updated_at: string;
  repair_count?: number;
  last_repair_at?: string | null;
}

export interface AssetListResponse {
  success: boolean;
  data: Asset[];
  meta: {
    current_page: number;
    total: number;
    per_page: number;
    last_page: number;
  };
}

export interface AssetFilters {
  search?: string;
  kondisi?: string;
  status_operasional?: string;
  tipe_barang?: string;
  ruangan?: string;
  per_page?: number;
  page?: number;
}

export const assetsApi = {
  // Get asset statistics
  getStats: async (): Promise<AssetStats> => {
    const response = await apiClient.get('/assets-bmn/stats');
    return response.data.data;
  },

  // Get list of assets with filters
  getAssets: async (filters?: AssetFilters): Promise<AssetListResponse> => {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const response = await apiClient.get<any>(
      `/assets?${params.toString()}`
    );
    
    return {
      success: response.data.success,
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  // Get single asset detail
  getAsset: async (id: number): Promise<Asset> => {
    const response = await apiClient.get(`/assets/${id}`);
    return response.data.data;
  },

  // Search BMN
  searchBmn: async (query: string): Promise<any[]> => {
    const response = await apiClient.get(`/assets/search/bmn?q=${encodeURIComponent(query)}`);
    return response.data.data;
  },

  // Promote BMN to Asset (Admin Layanan only)
  promote: async (kodeBarang: string, nup: string): Promise<Asset> => {
    const response = await apiClient.post('/assets/promote', {
      kode_barang: kodeBarang,
      nup: nup,
    });
    return response.data.data;
  },
};
