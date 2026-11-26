import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { OrganizationalSubUnitDto, OrganizationalSubUnitWithId } from "../../models/organizationalSubUnit";
import { addSuborganizational, fetchSuborganizationalById, fetchSuborganizationalUnits, updateSuborganizational, deleteOrganizationalSubUnit } from "./suborganizationalThunk";

interface SuborganizationalState {
    loading: boolean;
    error: string | null;
    suborganizationalDTOs: OrganizationalSubUnitDto[];
    suborganizational: OrganizationalSubUnitWithId | null;
}

const initialState: SuborganizationalState = {
    loading: false,
    error: null,
    suborganizationalDTOs: [],
    suborganizational: null,
}

export const subOrganizationalSlice = createSlice({
  name: "suborganizationalUnit",
  initialState,       
  reducers: {},
    extraReducers: (builder) => { 
        builder.addCase(fetchSuborganizationalUnits.pending, (state) => { 
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchSuborganizationalUnits.fulfilled , (state, action) => {
            state.loading = false;
            state.suborganizationalDTOs = action.payload;
        })
        .addCase(fetchSuborganizationalUnits.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || action.error.message || "Error al cargar materias";
        });  
        builder.addCase( fetchSuborganizationalById.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase( fetchSuborganizationalById.fulfilled, (state, action) => {
            state.loading = false;
            state.suborganizational = action.payload;
        })
        .addCase( fetchSuborganizationalById.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || action.error.message || "Error al buscar materia";
        });
        builder.addCase( addSuborganizational.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase( addSuborganizational.fulfilled, (state, action) => {
            state.loading = false;
            state.suborganizational = action.payload;
        })
        .addCase( addSuborganizational.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || action.error.message || "Error al crear materia";
        });
        builder.addCase( updateSuborganizational.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase( updateSuborganizational.fulfilled, (state, action) => {
            state.loading = false;
            state.suborganizational = action.payload;
        })
        .addCase( updateSuborganizational.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || action.error.message || "Error al actualizar materia";
        });
        builder.addCase(deleteOrganizationalSubUnit.pending, (state) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(deleteOrganizationalSubUnit.fulfilled, (state, action: PayloadAction<number>) => {
            state.loading = false;
            state.suborganizationalDTOs = state.suborganizationalDTOs.filter(s => s.id !== action.payload);
            if (state.suborganizational && state.suborganizational.id === action.payload) {
                state.suborganizational = null;
            }
        })
        .addCase(deleteOrganizationalSubUnit.rejected, (state, action) => {
            state.loading = false;
            state.error = (action.payload as string) || action.error.message || "Error al eliminar materia";
        });
    }    
})

export const subOrganizationalReducer = subOrganizationalSlice.reducer;