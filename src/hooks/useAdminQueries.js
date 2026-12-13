import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axiosInstance from "../services/axiosInstance";

// QUERY KEYS
export const QUERY_KEYS = {
  BATCHES: ["batches"],
  BATCH_DETAIL: (id) => ["batches", id],
  REGISTRATIONS: ["registrations"],
  INQUIRIES: ["inquiries"],
  STATS: ["stats"],
  SECTIONS: ["sections"],
  PRODUCTS: ["products"],
  ORDERS: ["orders"],
  SPECIAL_EVENTS: ["special-events"],
  SPECIAL_EVENT_DETAIL: (id) => ["special-events", id],
  SUBSCRIPTIONS: ["subscriptions"]
};

// 1. Batches Query
export const useBatchesQuery = (params = {}) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.BATCHES, params],
    queryFn: async () => {
      const res = await axiosInstance.get("/batches", { params });
      const list = res.data?.batches || res.data;
      return Array.isArray(list) ? list : [];
    }
  });
};

// 2. Batch Detail Query
export const useBatchDetailQuery = (batchId) => {
  return useQuery({
    queryKey: QUERY_KEYS.BATCH_DETAIL(batchId),
    queryFn: async () => {
      const res = await axiosInstance.get(`/batches/${batchId}`);
      return res.data || null;
    },
    enabled: Boolean(batchId)
  });
};

// 3. Registrations Query
export const useRegistrationsQuery = (params = {}) => {
  const mergedParams = { limit: 1000, ...params };
  return useQuery({
    queryKey: [...QUERY_KEYS.REGISTRATIONS, mergedParams],
    queryFn: async () => {
      const res = await axiosInstance.get("/registrations", { params: mergedParams });
      const list = res.data?.registrations || res.data;
      return Array.isArray(list) ? list : [];
    }
  });
};

// 4. Inquiries Query
export const useInquiriesQuery = () => {
  return useQuery({
    queryKey: QUERY_KEYS.INQUIRIES,
    queryFn: async () => {
      const res = await axiosInstance.get("/inquiries", { params: { limit: 1000 } });
      const list = res.data?.inquiries || res.data;
      return Array.isArray(list) ? list : [];
    }
  });
};

export const useUpdateInquiryStatusMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, notes }) => {
      const res = await axiosInstance.patch(`/inquiries/${id}`, { status, notes });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.INQUIRIES });
    }
  });
};

// 5. Overview Stats Query
export const useStatsQuery = () => {
  return useQuery({
    queryKey: QUERY_KEYS.STATS,
    queryFn: async () => {
      const res = await axiosInstance.get("/batches/overview/stats");
      return res.data || null;
    }
  });
};

// 6. Dynamic Sections Query
export const useSectionsQuery = () => {
  return useQuery({
    queryKey: QUERY_KEYS.SECTIONS,
    queryFn: async () => {
      const res = await axiosInstance.get("/sections");
      const list = res.data?.data || res.data;
      return Array.isArray(list) ? list : [];
    }
  });
};

// --- MUTATIONS ---

// Create Batch Mutation
export const useCreateBatchMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (batchData) => {
      const res = await axiosInstance.post("/batches", batchData);
      return res.data;
    },
    onSuccess: (newBatch) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BATCHES });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STATS });
    }
  });
};

// Update Batch Mutation
export const useUpdateBatchMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/batches/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BATCHES });
    }
  });
};

// Reschedule Batch Mutation (Migrates students)
export const useRescheduleBatchMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }) => {
      const res = await axiosInstance.post(`/batches/${id}/reschedule`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BATCHES });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.REGISTRATIONS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STATS });
    }
  });
};

// Reschedule Individual Student Mutation
export const useRescheduleStudentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bookingId, payload }) => {
      const res = await axiosInstance.patch(`/registrations/${bookingId}/reschedule`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.REGISTRATIONS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.BATCHES });
    }
  });
};

// Toggle Payment Status Mutation
export const useTogglePaymentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ bookingId, status }) => {
      const res = await axiosInstance.patch(`/registrations/${bookingId}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.REGISTRATIONS });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.STATS });
    }
  });
};

// Create Section Mutation
export const useCreateSectionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sectionData) => {
      const res = await axiosInstance.post("/sections", sectionData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SECTIONS });
    }
  });
};

// 7. Special Events Query
export const useSpecialEventsQuery = () => {
  return useQuery({
    queryKey: QUERY_KEYS.SPECIAL_EVENTS,
    queryFn: async () => {
      const res = await axiosInstance.get("/special-events", {
        params: { includeInactive: "true" }
      });
      const list = res.data?.data || res.data;
      return Array.isArray(list) ? list : [];
    }
  });
};

// Create Special Event Mutation
export const useCreateSpecialEventMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload) => {
      const res = await axiosInstance.post("/special-events", payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SPECIAL_EVENTS });
    }
  });
};

// Update Special Event Mutation
export const useUpdateSpecialEventMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await axiosInstance.put(`/special-events/${id}`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SPECIAL_EVENTS });
    }
  });
};

// Delete Special Event Mutation
export const useDeleteSpecialEventMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.delete(`/special-events/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SPECIAL_EVENTS });
    }
  });
};

// 8. Subscriptions Query & Lifecycle Mutations
export const useSubscriptionsQuery = (params = {}) => {
  return useQuery({
    queryKey: [...QUERY_KEYS.SUBSCRIPTIONS, params],
    queryFn: async () => {
      const res = await axiosInstance.get("/subscriptions", { params });
      return res.data || { subscriptions: [], stats: {} };
    }
  });
};

export const usePauseSubscriptionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.post(`/subscriptions/${id}/pause`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SUBSCRIPTIONS });
    }
  });
};

export const useResumeSubscriptionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.post(`/subscriptions/${id}/resume`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SUBSCRIPTIONS });
    }
  });
};

export const useCancelSubscriptionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, cancelAtCycleEnd = false }) => {
      const res = await axiosInstance.post(`/subscriptions/${id}/cancel`, { cancelAtCycleEnd });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SUBSCRIPTIONS });
    }
  });
};

export const useSyncSubscriptionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const res = await axiosInstance.post(`/subscriptions/${id}/sync`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SUBSCRIPTIONS });
    }
  });
};
