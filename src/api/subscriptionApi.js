import axiosClient from './axiosClient';

const subscriptionApi = {
  // Get all active plans
  getPlans: async () => {
    const response = await axiosClient.get('/subscriptions/plans');
    return response.map ? response.map(plan => ({
      id: plan.MaGoiDichVu,
      planType: plan.LoaiGoi,
      name: plan.TenGoi,
      description: plan.MoTa,
      price: plan.GiaTien,
      duration: plan.ThoiHan,
      features: plan.TinhNang,
      isActive: plan.TrangThaiHoatDong,
      displayOrder: plan.ThuTuHienThi,
      createdAt: plan.NgayTao,
      updatedAt: plan.NgayCapNhat,
    })) : response;
  },

  // Get current user subscription
  getCurrentSubscription: async () => {
    const response = await axiosClient.get('/subscriptions/current');
    if (!response) return null;
    return {
      id: response.MaDangKy,
      userId: response.MaNguoiDung,
      planId: response.MaGoiDichVu,
      planType: response.LoaiGoi,
      startDate: response.NgayBatDau,
      endDate: response.NgayKetThuc,
      status: response.TrangThai,
      autoRenew: response.TuDongGiaHan,
      createdAt: response.NgayTao,
      updatedAt: response.NgayCapNhat,
    };
  },

  // Create subscription (internal - called after payment)
  createSubscription: (data) => {
    return axiosClient.post('/subscriptions', data);
  },

  // Cancel subscription
  cancelSubscription: () => {
    return axiosClient.post('/subscriptions/cancel');
  }
};

export default subscriptionApi;
