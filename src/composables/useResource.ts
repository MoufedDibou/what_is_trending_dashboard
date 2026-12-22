import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'
import { api } from '@/lib/api'

interface ListParams {
  page?: number
  per_page?: number
  search?: string
  [key: string]: unknown
}

/** جلب قائمة مع ترقيم من الخادم */
export function useResourceList(resource: string, params: Ref<ListParams>) {
  return useQuery({
    queryKey: [resource, params],
    queryFn: async () => {
      const { data } = await api.get(`/admin/${resource}`, { params: params.value })
      return data
    },
    placeholderData: keepPreviousData, // تجنّب وميض الجدول أثناء الترقيم
    staleTime: 15_000,
  })
}

/** جلب عنصر واحد */
export function useResource(resource: string, id: Ref<number | null>) {
  return useQuery({
    queryKey: [resource, 'item', id],
    queryFn: async () => {
      const { data } = await api.get(`/admin/${resource}/${id.value}`)
      return data.data ?? data
    },
    enabled: computed(() => id.value !== null),
  })
}

/** عمليات CRUD مع إبطال تلقائي للـ cache */
export function useResourceMutations(resource: string) {
  const qc = useQueryClient()

  const create = useMutation({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await api.post(`/admin/${resource}`, payload)
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  })

  const update = useMutation({
    mutationFn: async ({ id, payload }: { id: number; payload: Record<string, unknown> }) => {
      const { data } = await api.patch(`/admin/${resource}/${id}`, payload)
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  })

  const remove = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/${resource}/${id}`)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [resource] }),
  })

  return { create, update, remove }
}
