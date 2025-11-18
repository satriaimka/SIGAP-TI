import apiClient from '../client';

export interface AssetBMN {
  id: number;
  kode_barang: string;
  nup: string;
  nama_barang: string;
  merk_type: string | null;
  tahun_pembelian: number | null;
  kondisi: 'baik' | 'rusak_ringan' | 'rusak_berat' | 'tidak_dapat_digunakan';
  lokasi: string | null;
  penanggung_jawab: string | null;
  status: 'active' | 'inactive' | 'disposed';
  repair_count: number;
  last_repair_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface AssetControlCard {
  id: number;
  bmn_id: number;
  bmn_kode_barang: string;
  bmn_nup: string;
  bmn_nama_barang: string;
  wo_id: number | null;
  wo_number: string | null;
  wo_type: 'sparepart' | 'vendor' | 'license' | null;
  sparepart_used: string | null;
  vendor_used: string | null;
  license_used: string | null;
  action_taken: string;
  cost: number | null;
  notes: string | null;
  created_by: number;
  created_by_name: string;
  created_at: string;
  updated_at: string;
  spareparts?: {
    id: number;
    name: string;
    quantity: number;
    unit_price: number;
    total_price: number;
  }[];
}

export interface AssetListParams {
  page?: number;
  per_page?: number;
  search?: string;
  kondisi?: AssetBMN['kondisi'] | 'all';
  status?: AssetBMN['status'] | 'all';
  lokasi?: string;
  tahun_pembelian?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface AssetListResponse {
  data: AssetBMN[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface AssetStats {
  total_assets: number;
  active_assets: number;
  inactive_assets: number;
  total_repairs: number;
  avg_repairs_per_asset: number;
  by_kondisi: {
    baik: number;
    rusak_ringan: number;
    rusak_berat: number;
    tidak_dapat_digunakan: number;
  };
}

export interface ControlCardListParams {
  page?: number;
  per_page?: number;
  search?: string;
  bmn_id?: number;
  wo_type?: 'sparepart' | 'vendor' | 'license' | 'all';
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface ControlCardListResponse {
  data: AssetControlCard[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ControlCardStats {
  total_entries: number;
  total_sparepart_entries: number;
  total_vendor_entries: number;
  total_license_entries: number;
  total_cost: number;
}

export const assetService = {
  // Get all assets with filters and pagination
  async getAssets(params?: AssetListParams): Promise<AssetListResponse> {
    const response = await apiClient.get('/assets-bmn', { params });
    return response.data;
  },

  // Get asset statistics
  async getAssetStats(): Promise<AssetStats> {
    const response = await apiClient.get('/assets-bmn/stats');
    return response.data;
  },

  // Get single asset by ID
  async getAssetById(id: number): Promise<AssetBMN> {
    const response = await apiClient.get(`/assets-bmn/${id}`);
    return response.data;
  },

  // Search assets (autocomplete)
  async searchAssets(query: string): Promise<AssetBMN[]> {
    const response = await apiClient.get('/assets-bmn/search', { params: { q: query } });
    return response.data;
  },

  // Get asset repair history
  async getAssetRepairHistory(id: number): Promise<AssetControlCard[]> {
    const response = await apiClient.get(`/assets-bmn/${id}/repair-history`);
    return response.data;
  },

  // Get all control cards with filters and pagination
  async getControlCards(params?: ControlCardListParams): Promise<ControlCardListResponse> {
    const response = await apiClient.get('/asset-control-cards', { params });
    return response.data;
  },

  // Get control card statistics
  async getControlCardStats(params?: { date_from?: string; date_to?: string }): Promise<ControlCardStats> {
    const response = await apiClient.get('/asset-control-cards/stats', { params });
    return response.data;
  },

  // Get single control card by ID
  async getControlCardById(id: number): Promise<AssetControlCard> {
    const response = await apiClient.get(`/asset-control-cards/${id}`);
    return response.data;
  },
};
