import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../../api/api.axios";
import { Role } from "../../models/roles";
import { abortArgs } from "@/utils/requestAbort";
import { hasPendingOperation } from "@/features/operations/operationSelectors";

export const fetchAllRole = createAsyncThunk<Role[], void, { rejectValue: string}>(
    "roles/fetchAll", async (_ , { rejectWithValue, signal}) => {
        try {
            const { data } = await axiosWithAuth.get("role/all", ...abortArgs(signal));
            
            return data;

        } catch (error) {
            return rejectWithValue(stringifyError(error));

        }
    },
    { condition: (_, { getState }) => !hasPendingOperation(getState, "roles/fetchAll") }
)
