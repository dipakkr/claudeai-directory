import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { trackSkillAction } from "@/lib/analytics";
import { api } from "@/lib/api";
import type { Bookmark } from "@/types";

export function useBookmarks() {
  return useQuery({
    queryKey: ["bookmarks"],
    queryFn: () => api.get<Bookmark[]>("/bookmarks"),
  });
}

export const bookmarksQuery = {
  queryKey: ["bookmarks"],
  queryFn: () => api.get<Bookmark[]>("/bookmarks"),
};

export function useOptionalBookmarks(enabled: boolean) {
  return useQuery({ ...bookmarksQuery, enabled });
}

export function useAddBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { target_type: string; target_id: string }) =>
      api.post<Bookmark & { changed?: boolean }>("/bookmarks", data),
    onSuccess: (result, target) => {
      if (target.target_type === "skill" && result.changed === true) {
        trackSkillAction(target.target_id, "bookmark_added", "directory");
      }
      return queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
}

export function useRemoveBookmark() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.del(`/bookmarks/${id}`),
    onMutate: (id) => {
      // DELETE returns 204. Keep just the public skill ID before the cache refreshes.
      const target = queryClient.getQueryData<Bookmark[]>(bookmarksQuery.queryKey)?.find(item => item.id === id);
      return target?.target_type === "skill" ? target.target_id : undefined;
    },
    onSuccess: (_, _id, skillId) => {
      if (skillId) trackSkillAction(skillId, "bookmark_removed", "directory");
      return queryClient.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
}
