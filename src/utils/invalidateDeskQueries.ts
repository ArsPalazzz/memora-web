import { QueryClient } from "@tanstack/react-query";
import {
  FOLDER_CONTENTS,
  FOLDER_INFO,
  FOLDERS_FLAT,
  PINNED_FOLDERS,
  ROOT_FOLDERS,
  USER_CARD,
  USER_CARD_SEARCH,
  USER_CARDS,
  USER_DAILY,
  USER_DESK,
  USER_DESKS,
  USER_DESKS_SHORT,
  USER_FOLDERS,
  USER_INBOX_SUMMARY,
  USER_REVIEW_SUMMARY,
} from "@/routes/react-query";
import {
  FetchDeskResponse,
  FetchDesksResponse,
} from "@/services/desk/desk.types";

export type DeskMetadataPatch = Pick<
  FetchDesksResponse,
  "title" | "description"
>;

type FolderContentItem = {
  sub: string;
  title: string;
  description?: string;
  type: "folder" | "desk";
};

const DESK_LIST_QUERY_KEYS = [
  [USER_DESKS],
  [ROOT_FOLDERS],
  [FOLDERS_FLAT],
  [PINNED_FOLDERS],
  [USER_DESKS_SHORT],
  [FOLDER_CONTENTS],
  [FOLDER_INFO],
  [USER_FOLDERS],
] as const;

export function patchDeskMetadataInCaches(
  queryClient: QueryClient,
  deskSub: string,
  patch: DeskMetadataPatch
) {
  queryClient.setQueryData<FetchDeskResponse>([USER_DESK, deskSub], (old) =>
    old ? { ...old, ...patch } : old
  );

  queryClient.setQueryData<FetchDesksResponse[]>([USER_DESKS], (old) =>
    old?.map((desk) =>
      desk.sub === deskSub ? { ...desk, ...patch } : desk
    )
  );

  for (const [queryKey, data] of queryClient.getQueriesData<
    FolderContentItem[]
  >({ queryKey: [FOLDER_CONTENTS] })) {
    if (!data) continue;

    queryClient.setQueryData(
      queryKey,
      data.map((item) =>
        item.sub === deskSub && item.type === "desk"
          ? {
              ...item,
              title: patch.title,
              description: patch.description ?? item.description,
            }
          : item
      )
    );
  }
}

export async function invalidateDeskListQueries(queryClient: QueryClient) {
  await Promise.all(
    DESK_LIST_QUERY_KEYS.map((queryKey) =>
      queryClient.invalidateQueries({ queryKey, refetchType: "all" })
    )
  );
}

export async function invalidateAfterAnkiImport(queryClient: QueryClient) {
  queryClient.removeQueries({ queryKey: [USER_DESK] });
  queryClient.removeQueries({ queryKey: [USER_CARDS] });
  queryClient.removeQueries({ queryKey: [USER_CARD] });
  queryClient.removeQueries({ queryKey: [USER_CARD_SEARCH] });

  await Promise.all([
    invalidateDeskListQueries(queryClient),
    queryClient.invalidateQueries({ queryKey: [USER_DAILY], refetchType: "all" }),
    queryClient.invalidateQueries({
      queryKey: [USER_REVIEW_SUMMARY],
      refetchType: "all",
    }),
    queryClient.invalidateQueries({
      queryKey: [USER_INBOX_SUMMARY],
      refetchType: "all",
    }),
  ]);
}
