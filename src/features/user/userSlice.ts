import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { UserResponse, UserWithId } from "../../models/user";

import { registerUser, updateRegisterUser } from "../../services/userService";
import { fetchAllUsers, fetchUserById, deleteUser } from "./userThunk";
import { setUserData, setUserPhoto } from "./userActions";
import { getStoredPhotoUrl } from "../../utilities/photoStorage";

export { setUserData, setUserPhoto } from "./userActions";

export interface UserState {
  id: number | null;
  users: UserResponse[];
  user: UserResponse |  null;
  userUpdate: UserWithId | null,
  photoUrl: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
    id: null,
    users: [],
    user: null,
    userUpdate: null,
    photoUrl: getStoredPhotoUrl(),
    loading: false,
    error: null
}

const userSlice = createSlice({
    name: "users",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(setUserData, (state, action) => {
            state.id = action.payload as number | null;
        });
        builder.addCase(setUserPhoto, (state, action) => {
            state.photoUrl = action.payload;
        });
        builder.addCase(registerUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(registerUser.fulfilled, (state) => {
            state.loading = false;
        });
        builder.addCase(registerUser.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || 'Error al crear usuario';
        });
        builder.addCase(fetchAllUsers.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchAllUsers.fulfilled, (state, action) => {
            state.loading = false;
            state.users = action.payload;
        });
        builder.addCase(fetchAllUsers.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || 'Error al listar usuarios';
        });
        builder.addCase(fetchUserById.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchUserById.fulfilled, (state, action) => {
            state.loading = false;
            state.user = action.payload;
        });
        builder.addCase(fetchUserById.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || "Error al cargar al usuario";
        });
        builder.addCase(updateRegisterUser.pending, (state)=> {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(updateRegisterUser.fulfilled, (state, action) => {
            state.loading = false;
            state.userUpdate = action.payload;
            if (action.payload?.id) {
                const index = state.users.findIndex(u => String(u.id) === String(action.payload.id));
                if (index !== -1) {
                    state.users[index] = {
                        ...state.users[index],
                        username: action.payload.username,
                        email: action.payload.email,
                    };
                }
            }
        });
        builder.addCase(updateRegisterUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });
        builder.addCase(deleteUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(deleteUser.fulfilled, (state, action: PayloadAction<number>) => {
            state.loading = false;
            state.users = state.users.filter(u => Number(u.id) !== action.payload);
            if (state.user && Number(state.user.id) === action.payload) {
                state.user = null;
            }
        });
        builder.addCase(deleteUser.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || "Error al eliminar usuario";
        });
    }
})

export const userReducer = userSlice.reducer;