import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  OrganizationalUnitDto,
  OrganizationalUnitWithId,
} from "../../models/organizationalUnit.d";
import { fetchOrganizationalUnit, addOrganizationalUnit, fetchOrganizationalUnitDto, fetchOrganizationalById, updateOrganizationaUnit, deleteOrganizationalUnit } from '../organization/organizationalThunk';

interface OrganizationalState {
  organizationals: OrganizationalUnitWithId[];
  organizational: OrganizationalUnitWithId | null;
  organizationalsDto: OrganizationalUnitDto[];
  loading: boolean;
  error: string | null;
}

const initialState: OrganizationalState = {
  organizationals: [],
  organizationalsDto: [],
  organizational: null,
  loading: false,
  error: null,
};

const organizationalSlice = createSlice({
  name: "organizational",
  initialState,

  reducers: {},
  extraReducers: (builder) => {
     builder.addCase(fetchOrganizationalById.pending, (state) => {
        state.loading = true;
        state.error = null;
     })
     .addCase(fetchOrganizationalById.fulfilled, (state, action: PayloadAction<OrganizationalUnitWithId>) => {
        state.loading = false;
        state.organizational = action.payload;
     })
     .addCase(fetchOrganizationalById.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || action.error.message || "Error al buscar departamento";
     });

    builder.addCase( fetchOrganizationalUnit.pending, (state) => {
         state.loading = true;
    })
    .addCase(fetchOrganizationalUnit.fulfilled, (state, action) => {
       state.loading = false;
       state.organizationals = action.payload;
    })
    .addCase(fetchOrganizationalUnit.rejected, (state, action) => {
       state.error = (action.payload as string) || action.error.message || "Error al cargar departamentos";
       state.loading = false; 
    })
    .addCase(fetchOrganizationalUnitDto.pending, (state) => {
       state.loading = true;
    })
    .addCase(fetchOrganizationalUnitDto.fulfilled, (state, action) => {
       state.loading = false;
       state.organizationalsDto = action.payload;
    })
    .addCase(fetchOrganizationalUnitDto.rejected, (state, action) => {
       state.error = (action.payload as string) || action.error.message || "Error al cargar departamentos DTO";
       state.loading = false; 
    })    
    .addCase(addOrganizationalUnit.pending, (state) => {
       state.loading = true;
       state.error = null;
    })
    .addCase(addOrganizationalUnit.fulfilled, (state, action) => {
      state.loading = false;
      state.organizationals.push(action.payload);
    })
    .addCase(addOrganizationalUnit.rejected, (state, action)=> {
       state.loading = false;
       state.error = (action.payload as string) || action.error.message || "Error al crear departamento";
    })
    .addCase(updateOrganizationaUnit.pending, (state) => {
       state.loading = true;
       state.error = null;
    })
    .addCase(updateOrganizationaUnit.fulfilled, (state, action) => {
       state.loading = false;
       state.organizational = action.payload;
       const index = state.organizationals.findIndex(org => org.id === action.payload.id);
       if (index !== -1) {
         state.organizationals[index] = action.payload;
       }
    })
    .addCase(updateOrganizationaUnit.rejected, (state, action) => {
       state.loading = false;
       state.error = (action.payload as string) || action.error.message || "Error al actualizar departamento";
    })
    .addCase(deleteOrganizationalUnit.pending, (state) => {
       state.loading = true;
       state.error = null;
    })
    .addCase(deleteOrganizationalUnit.fulfilled, (state, action: PayloadAction<number>) => {
       state.loading = false;
       state.organizationals = state.organizationals.filter(org => org.id !== action.payload);
       state.organizationalsDto = state.organizationalsDto.filter(org => org.id !== action.payload);
       if (state.organizational && state.organizational.id === action.payload) {
         state.organizational = null;
       }
    })
    .addCase(deleteOrganizationalUnit.rejected, (state, action) => {
       state.loading = false;
       state.error = (action.payload as string) || action.error.message || "Error al eliminar departamento";
    });
  }
});

export default organizationalSlice.reducer;
//export const {fetchStart, fetchSuccess, setOrganizational, setOrganizationals } = organizationalSlice.actions;