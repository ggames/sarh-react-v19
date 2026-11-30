import { createAsyncThunk } from "@reduxjs/toolkit";
import { stringifyError } from "@/utils/errorMessage";
import axiosWithAuth from "../api/api.axios";

export const logoutUser = () => axiosWithAuth.post('/auth/logout');
import { notifyError, notifySuccess } from "@/features/notifications/notificationActions";
import { UserUpdate, UserWithId } from "../models/user";
import { AxiosError } from "axios";



export const updateRegisterUser = createAsyncThunk<
    UserWithId,
    { userId: number; updateUser: UserUpdate; file?: File },
    { rejectValue: string }
>(
    "user/updateRegisterUser",
    async ({ userId, updateUser, file }, { dispatch, rejectWithValue }) => {
        try {
            const formData = new FormData();

            formData.append(
                "updateUser",
                new Blob([JSON.stringify(updateUser)], {
                    type: "application/json",
                })
            );

            if (file) {
                formData.append("file", file);
            }

            const { data } = await axiosWithAuth.put<UserWithId>(
                `/user/update/${userId}`,
                formData
            );

            dispatch(notifySuccess("El usuario se actualizó con éxito"));
            return data;

        } catch (error) {
            if (error instanceof AxiosError) {
                const status = error.response?.status;

                if ((status === 400 || status === 422) && error.response?.data) {
                    const validationErrors = error.response.data as Record<string, string>;
                    Object.values(validationErrors).forEach(msg => dispatch(notifyError(msg)));
                    return rejectWithValue("Errores de validación");
                }

                if (status === 403) {
                    dispatch(notifyError("No tiene permisos para realizar esta acción"));
                    return rejectWithValue("Acceso denegado");
                }
                if (status === 409) {
                    dispatch(notifyError("El usuario ya se encuentra registrado"));
                    return rejectWithValue("conflicto");
                }
            }

            dispatch(notifyError("Error inesperado al actualizar el usuario"));
            return rejectWithValue("Error inesperado");
        }
    }
);


export const registerUser = createAsyncThunk("user/registerUser",
    async (formData: FormData, { dispatch, rejectWithValue }) => {
        try {

            const response = await axiosWithAuth.post("user/create", formData, {
                headers: { 'Content-Type': "multipart/form-data" }
            });
            dispatch(notifySuccess("El usuario se registro con exito"));
            return response.data;
        } catch (error) {


            return rejectWithValue(stringifyError(error));

        }
    }
)

const blobToDataUrl = (blob: Blob): Promise<string> =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error ?? new Error("No se pudo leer la foto"));
        reader.readAsDataURL(blob);
    });

export const fetchUserPhoto = async (username: string): Promise<string> => {
    const response = await axiosWithAuth.get<Blob>(`/user/${username}/photo`, {
        responseType: 'blob'
    });
    return blobToDataUrl(response.data);
}
export const updateUserProfilePicture = createAsyncThunk<
    string, // backend devuelve la nueva ruta
    { userId: number; file: File },
    { rejectValue: string }
>(
    "user/updateProfilePicture",
    async ({ userId, file }, { dispatch, rejectWithValue }) => {
        try {
            const formData = new FormData();
            formData.append("file", file);

            const { data } = await axiosWithAuth.put<string>(
                `/user/${userId}`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            dispatch(notifySuccess("Foto de perfil actualizada"));
            return data;
        } catch (error) {
            if (error instanceof AxiosError && error.response) {
                dispatch(notifyError("Error al actualizar la imagen"));
                return rejectWithValue("No se pudo actualizar la imagen");
            }

            return rejectWithValue("Error inesperado");
        }
    }
);