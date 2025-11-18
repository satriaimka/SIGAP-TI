import apiClient from './client';

export interface AssetStats {
  total_assets: number;
  condition_baik: number;
  condition_rusak_ringan: number;
  condition_rusak_berat: number;
}

export interface AssetStatsResponse {
  success: boolean;
  data: AssetStats;
}

export const assetsApi = {
  getStats: async (): Promise<AssetStats> => {
    const response = await apiClient.get<AssetStatsResponse>('/assets-bmn/stats');
    return response.data.data;
  },
};
