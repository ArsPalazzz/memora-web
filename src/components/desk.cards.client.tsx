
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/utils/auth";
import { SectionLoader } from "./ui/Loader";
import { CardImage } from "./ui/CardImage";
import { Box, Card, IconButton, Typography } from "@mui/material";
import Header from "./layout/Header";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { USER_CARDS, USER_DESK } from "@/routes/react-query";
import { useProtectedRequest } from "@/utils/protected";
import {
  deleteCardRequest,
  deleteCardImageRequest,
  fetchDeskCardsRequest,
  regenerateCardExamplesRequest,
  updateCardRequest,
  uploadCardImageRequest,
} from "@/services/desk/desk";
import { FetchDeskCardsResponse } from "@/services/desk/desk.types";
import { normalizeCardExamples } from "@/utils/cardExamples";
import DeleteIcon from "@mui/icons-material/Delete";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuthContext } from "@/context/AuthContext";
import EditCardModal from "./modals/EditCard/EditCard.modal";
import {
  updateCardSchema,
  UpdateCardValues,
} from "@/schemas/updateCard.schema";
import WithBottomNav from "./layout/WithBottomNav";
import { BOTTOM_NAV_HEIGHT } from "./layout/bottom-nav.constants";
import { useNotification } from "@/context/NotificationContext";

const PLAY_BUTTON_HEIGHT = 64;

export default function DeskCardsClient() {
  const params = useParams() as { id: string };
  const { loading, authenticated } = useAuth();
  const { accessToken } = useAuthContext();
  const queryClient = useQueryClient();
  const { call } = useProtectedRequest();

  const sub = params.id;

  const { data: cards, isLoading: isDeskLoading } = useQuery({
    queryKey: [USER_CARDS, sub],
    enabled: !!sub,
    queryFn: async () => call((token) => fetchDeskCardsRequest(sub, token)),
    placeholderData: () => queryClient.getQueryData([USER_CARDS, sub]),
  });

  const [updateCardModalSub, setUpdateCardModalSub] = useState("");
  const [editCardImageUrl, setEditCardImageUrl] = useState<string | null>(null);

  const navigate = useNavigate();

  const {
    handleSubmit: handleSubmitUpdateCard,
    register: registerUpdateCard,
    reset: resetUpdateCard,
    getValues: getUpdateCardValues,
    setValue: setUpdateCardValue,
    formState: {
      errors: errorsUpdateCard,
      isDirty: isUpdateCardDirty,
      dirtyFields: updateCardDirtyFields,
    },
    control: controlUpdateCard,
  } = useForm<UpdateCardValues>({
    resolver: zodResolver(updateCardSchema),
    mode: "onChange",
    defaultValues: { front: [], back: [], examples: [] },
  });

  const onUpdateCardSubmit = (data: UpdateCardValues) => {
    updateCardMutation.mutate({ data, token: accessToken! });
  };

  const onDeleteCardSubmit = (cardSub: string) => {
    deleteCardMutation.mutate({ token: accessToken!, cardSub });
  };

  const { notifySuccess, notifyError } = useNotification();

  const updateCardMutation = useMutation({
    mutationFn: (payload: { data: UpdateCardValues; token: string }) => {
      const values = {
        front: payload.data.front.map((item) => item.value),
        back: payload.data.back.map((item) => item.value),
        examples: normalizeCardExamples(
          payload.data.examples.map((item) => item.value)
        ),
      };

      const data = { card_sub: updateCardModalSub, payload: values };

      return call(() => updateCardRequest(data, payload.token));
    },
    onSuccess: () => {
      resetUpdateCard();
      setUpdateCardModalSub("");
      setEditCardImageUrl(null);
      notifySuccess(`Card updated successfully`);

      queryClient.invalidateQueries({ queryKey: [USER_DESK, sub] });
      queryClient.invalidateQueries({ queryKey: [USER_CARDS, sub] });
    },
    onError: (err) => {
      console.warn(err);
      notifyError(err.message);
    },
  });

  const patchCardImageInList = (cardSub: string, imageUrl: string | null) => {
    queryClient.setQueryData<FetchDeskCardsResponse[]>([USER_CARDS, sub], (old) =>
      old?.map((card) =>
        card.sub === cardSub ? { ...card, image_url: imageUrl } : card
      )
    );
  };

  const uploadCardImageMutation = useMutation({
    mutationFn: (file: File) =>
      call((token) => uploadCardImageRequest(updateCardModalSub, file, token)),
    onSuccess: (data) => {
      setEditCardImageUrl(data.image_url);
      patchCardImageInList(updateCardModalSub, data.image_url);
      notifySuccess("Photo uploaded");
    },
    onError: (err) => {
      notifyError(err.message);
    },
  });

  const deleteCardImageMutation = useMutation({
    mutationFn: () =>
      call((token) => deleteCardImageRequest(updateCardModalSub, token)),
    onSuccess: () => {
      setEditCardImageUrl(null);
      patchCardImageInList(updateCardModalSub, null);
      notifySuccess("Photo removed");
    },
    onError: (err) => {
      notifyError(err.message);
    },
  });

  const deleteCardMutation = useMutation({
    mutationFn: (payload: { token: string; cardSub: string }) => {
      const data = { cardSub: payload.cardSub };

      return call(() => deleteCardRequest(data, payload.token));
    },
    onSuccess: () => {
      notifySuccess(`Card deleted successfully`);

      queryClient.invalidateQueries({ queryKey: [USER_DESK, sub] });
      queryClient.invalidateQueries({ queryKey: [USER_CARDS, sub] });
    },
    onError: (err) => {
      console.warn(err);
      notifyError(err.message);
    },
  });

  const regenerateExamplesMutation = useMutation({
    mutationFn: (payload: { cardSub: string; token: string }) =>
      call(() => regenerateCardExamplesRequest(payload.cardSub, payload.token)),
    onSuccess: (data) => {
      resetUpdateCard({
        ...getUpdateCardValues(),
        examples: data.examples.map((value) => ({ value })),
      });
      notifySuccess(
        data.examples.length > 0
          ? `Generated ${data.examples.length} examples`
          : "No examples could be generated"
      );
      queryClient.invalidateQueries({ queryKey: [USER_DESK, sub] });
      queryClient.invalidateQueries({ queryKey: [USER_CARDS, sub] });
    },
    onError: (err) => {
      console.warn(err);
      notifyError(err.message);
    },
  });

  useEffect(() => {
    if (cards && updateCardModalSub) {
      const el = cards.filter((item) => item.sub === updateCardModalSub)[0];

      resetUpdateCard({
        front: el.frontVariants.map((item) => ({ value: item })),
        back: el.backVariants.map((item) => ({ value: item })),
        examples: (el.examples ?? []).map((item) => ({ value: item })),
      });
      setEditCardImageUrl(el.image_url ?? null);
    }
  }, [cards, updateCardModalSub, resetUpdateCard]);

  if (loading) {
    return (
      <WithBottomNav>
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Header title="Deck Cards" onBack={() => navigate(-1)} />
          <SectionLoader />
        </Box>
      </WithBottomNav>
    );
  }
  if (!authenticated) return null;

  return (
    <>
      <WithBottomNav>
        <Box
          sx={{
            position: "relative",
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Header title="Deck Cards" onBack={() => navigate(-1)} />

          {isDeskLoading && !cards ? (
            <SectionLoader />
          ) : (
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                paddingBottom: `calc(${PLAY_BUTTON_HEIGHT + 16}px + ${BOTTOM_NAV_HEIGHT})`,
              }}
            >
              {cards && !!cards.length && (
                <Box sx={{ pt: 2, px: 2 }}>
                  <Box
                    sx={{
                      display: {
                        xs: "grid",
                        md: "flex",
                      },
                      gridTemplateColumns: {
                        xs: "1fr 1fr",
                      },
                      gap: {
                        xs: 1,
                        md: 2,
                      },
                      width: "100%",

                      flexWrap: {
                        xs: "nowrap",
                        md: "wrap",
                      },
                      justifyContent: "stretch",
                      overflowX: {
                        xs: "visible",
                        md: "hidden",
                      },
                    }}
                  >
                    {cards?.map((card, index) => (
                      <Card
                        key={card.sub}
                        sx={{
                          gridColumn: {
                            xs: (index % 2) + 1,
                            md: "unset",
                          },
                          gridRow: {
                            xs: Math.floor(index / 2) + 1,
                            md: "unset",
                          },
                          flex: {
                            xs: "0 0 auto",
                            md: "0 0 calc(33.333% - 16px)",
                            lg: "0 0 calc(25% - 16px)",
                          },
                          width: {
                            xs: "100%",
                            md: "auto",
                          },
                          maxWidth: {
                            xs: "none",
                            md: "200px",
                            lg: "220px",
                          },
                          minWidth: {
                            md: "180px",
                          },
                          height: {
                            xs: "44vw",
                            sm: "40vw",
                            md: "200px",
                            lg: "220px",
                          },
                          boxShadow: 3,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          px: 2,
                          py: 3,
                          mb: 1,
                          textAlign: "center",
                          transition: "0.25s ease",
                          position: "relative",
                          "&:hover": {
                            transform: "translateY(-4px)",
                            boxShadow: 6,
                          },
                        }}
                        onClick={() => setUpdateCardModalSub(card.sub)}
                      >
                        <IconButton
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 4,
                            right: 4,
                            bgcolor: "background.paper",
                            "&:hover": { bgcolor: "error.light" },
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteCardSubmit(card.sub);
                          }}
                        >
                          <DeleteIcon fontSize="small" color="error" />
                        </IconButton>
                        {card.image_url && (
                          <Box sx={{ mb: 1 }}>
                            <CardImage url={card.image_url} size="thumb" />
                          </Box>
                        )}
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 600, mb: 1 }}
                        >
                          {card.frontVariants[0]}
                          {card.frontVariants.length > 1 && (
                            <Box
                              component="span"
                              sx={{
                                fontWeight: 400,
                                color: "text.secondary",
                                ml: 0.5,
                              }}
                            >
                              +{card.frontVariants.length - 1} more
                            </Box>
                          )}
                        </Typography>

                        <Box
                          sx={{
                            width: "60%",
                            height: "2px",
                            bgcolor: "divider",
                            my: 1,
                            borderRadius: 1,
                          }}
                        />

                        <Typography
                          variant="body2"
                          sx={{ color: "text.primary" }}
                        >
                          {card.backVariants[0]}
                          {card.backVariants.length > 1 && (
                            <Box
                              component="span"
                              sx={{
                                fontWeight: 400,
                                color: "text.secondary",
                                ml: 0.5,
                              }}
                            >
                              +{card.backVariants.length - 1} more
                            </Box>
                          )}
                        </Typography>
                      </Card>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </Box>
      </WithBottomNav>

      {cards && updateCardModalSub && (
        <EditCardModal
          open={!!updateCardModalSub}
          onClose={() => setUpdateCardModalSub("")}
          errors={errorsUpdateCard}
          register={registerUpdateCard}
          onSubmit={handleSubmitUpdateCard(onUpdateCardSubmit)}
          control={controlUpdateCard}
          setValue={setUpdateCardValue}
          onRegenerateExamples={() =>
            regenerateExamplesMutation.mutate({
              cardSub: updateCardModalSub,
              token: accessToken!,
            })
          }
          isRegeneratingExamples={regenerateExamplesMutation.isPending}
          isUpdating={updateCardMutation.isPending}
          isDirty={isUpdateCardDirty}
          examplesDirty={!!updateCardDirtyFields.examples}
          imageUrl={editCardImageUrl}
          onImageSelected={(file) => uploadCardImageMutation.mutate(file)}
          onImageDelete={() => deleteCardImageMutation.mutate()}
          isImageUploading={uploadCardImageMutation.isPending}
          isImageDeleting={deleteCardImageMutation.isPending}
          onDelete={() => onDeleteCardSubmit(updateCardModalSub)}
        />
      )}
    </>
  );
}
