import { zodResolver } from "@hookform/resolvers/zod";
import { FieldErrors, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { addPlantPosition } from "../../../features/plant/plantPositionThunk";
import { useAppDispatch } from "../../../hooks/store";
import { PlantPositionRequest } from "../../../models/plant-position";
import {
  plantPositionCreateDefaults,
  plantPositionCreateSchema,
  PlantPositionCreateForm,
} from "./plantPositionCreateSchema";

export const usePlantPositionCreateForm = (
  setActiveTab: (tab: string) => void
) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const methods = useForm<PlantPositionCreateForm>({
    resolver: zodResolver(plantPositionCreateSchema),
    defaultValues: plantPositionCreateDefaults,
  });

  const onSubmit = async (data: PlantPositionCreateForm) => {
    const plantPosition: PlantPositionRequest = {
      id: 0,
      positionId: data.position.id,
      agentId: data.agent.id,
      organizationalSubUnit: data.organizationalSubUnit,
      characterplantID: data.characterPlant,
      currentStatusID: data.currentStatus,
      dateFrom: data.dateFrom,
      dateTo: data.dateTo ?? "",
      reasonForMovement: data.reasonForMovement,
    };

    try {
      await dispatch(addPlantPosition(plantPosition)).unwrap();
      toast.success("Planta de cargo creada con éxito");
      navigate(-1);
    } catch (err) {
      if (err instanceof Error) {
        toast.error(err.message);
      } else {
        toast.error("Error al crear la planta de cargo");
      }
    }
  };

  const onError = (errors: FieldErrors<PlantPositionCreateForm>) => {
    if (errors.agent) {
      setActiveTab("tab1");
    } else if (errors.position) {
      setActiveTab("tab2");
    } else if (
      errors.reasonForMovement ||
      errors.characterPlant ||
      errors.currentStatus ||
      errors.dateFrom ||
      errors.dateTo ||
      errors.organizationalSubUnit
    ) {
      setActiveTab("tab3");
    }
  };

  return { methods, onSubmit, onError };
};
