import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gamesOf } from "../pages/games.ts";
import { accountQuery } from "./account.ts";
import { api } from "./api.ts";
import { useStore } from "./store.ts";

/** The rating of the latest game. It only decides who counts as a similar level. */
export function useRating(): number | null {
  const { username } = useStore();
  const { data: games } = useQuery({ ...gamesOf(username ?? ""), enabled: username !== null });
  return games?.[0]?.rating ?? null;
}

export function useRankedChoice() {
  const client = useQueryClient();
  const rating = useRating();
  return useMutation({
    mutationFn: async (isRanked: boolean) => api?.account.setRanked.mutate({ isRanked, rating }),
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: accountQuery.queryKey }),
        client.invalidateQueries({ queryKey: ["ranking"] }),
      ]),
  });
}
