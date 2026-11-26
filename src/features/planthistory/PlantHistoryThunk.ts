import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import { PlantHistoryWithId } from "../../models/plant-history";
import axiosWithAuth from "../../api/api.axios";
import { abortArgs } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";


export const fetchPlantHistoryList = createAsyncThunk<
  PlantHistoryWithId[],
  { planthistory_id: number },
  { rejectValue: string }
 >("planthistory/fetchAll", async ({ planthistory_id }, { rejectWithValue, signal }) => {
  try {
    const { data } = await axiosWithAuth.get<PlantHistoryWithId[]>(
      `planthistory/${planthistory_id}`,
      ...abortArgs(signal)
    );

    return data;
  } catch (error) {
    return rejectWithValue(stringifyError(error));
  }
}, { condition: (_, { getState }) => !hasPendingOperation(getState, "planthistory/fetchAll") });

export const fetchPlantHistoryLast = createAsyncThunk<
  PlantHistoryWithId,
  { planthistory_id: number },
  { rejectValue: string }
 >("planthistory/fetchLast", async( {planthistory_id}, { rejectWithValue, signal} ) =>{
    try {
        const { data } = await axiosWithAuth.get<PlantHistoryWithId>(
          `planthistory/top/${planthistory_id}`,
          ...abortArgs(signal)
        )

         return data;
    } catch (error) {
        return rejectWithValue(stringifyError(error));
    }
});
